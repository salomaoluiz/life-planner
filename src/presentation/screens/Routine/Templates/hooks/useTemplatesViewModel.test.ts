import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { RoutineRefused } from "@domain/entities/errors";
import { RoutineTemplates } from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { asyncStorage } from "@infrastructure/storage";
import invalidateRoutineTemplates from "@screens/Routine/hooks/invalidateRoutineTemplates";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";

import useTemplatesViewModel from "./useTemplatesViewModel";

jest.mock("expo-router", () => ({
  router: {
    back: jest.fn(),
    canGoBack: jest.fn(),
    replace: jest.fn(),
    setParams: jest.fn(),
  },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/storage", () => ({
  ...jest.requireActual("@infrastructure/storage"),
  asyncStorage: { getString: jest.fn(), setString: jest.fn() },
}));
jest.mock("@application/providers/user");
jest.mock("@screens/Routine/hooks/useRoutineTemplates");
jest.mock("@screens/Routine/hooks/invalidateRoutineTemplates", () => jest.fn());
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteRoutineTemplateUseCase: { execute: jest.fn(), uniqueName: "delete" },
  },
}));

const task = {
  frequency: { interval: 1, kind: "INTERVAL" as const, unit: "DAY" as const },
  maintenance: null,
  name: "Feed",
  notes: null,
  room: null,
  scheduleMode: "CALENDAR" as const,
  time: { kind: "ANY" as const },
  weight: 2,
};
const data: RoutineTemplates = {
  groups: [
    { key: "HOME", name: "House" },
    { key: "PET", name: "Pet" },
  ],
  items: [
    {
      canWrite: false,
      color: "#4F5BD5",
      description: null,
      icon: "dumbbell",
      id: "t-1",
      name: "My ABC",
      owner: { id: "f-1", name: "Silva", type: OwnerType.FAMILY },
      taskCount: 3,
      taskPreview: ["A"],
    },
  ],
  presets: [
    {
      color: "#B45309",
      description: "",
      group: "PET",
      icon: "dog",
      key: "PET_DOG",
      name: "Dog care",
      tasks: [task],
    },
  ],
};
const mutate = jest.fn();
const reset = jest.fn();

function setup(
  params: Record<string, string> = {},
  query: Record<string, unknown> = { data, error: null, isFetching: false },
  mutation: Record<string, unknown> = {},
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: "u-1" } } } as never);
  jest.mocked(useRoutineTemplates).mockReturnValue({
    refetch: jest.fn(),
    ...query,
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    reset,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useTemplatesViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(asyncStorage.getString).mockReturnValue(null);
});

it("SHOULD start on All with the groups that have presets AND the user's templates", () => {
  const { result } = setup();

  expect(result.current.filter).toBe("ALL");
  expect(result.current.model?.sections.map((section) => section.key)).toEqual([
    "PET",
  ]);
  expect(result.current.model?.mine).toHaveLength(1);
  expect(result.current.isLoading).toBe(false);
});

it("SHOULD remember the filter per user AND hide the presets for Your templates", () => {
  const { result } = setup();

  act(() => result.current.onFilter("MINE"));

  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "routines.templates.filter.u-1",
    "MINE",
  );
  expect(result.current.model?.showApp).toBe(false);
});

it("SHOULD let the group param win until a chip is tapped", () => {
  const { result } = setup({ group: "PET" });

  expect(result.current.filter).toBe("PET");
});

it("SHOULD open the review with a preset key or a template id", () => {
  const { result } = setup();
  const [preset] = result.current.model?.sections[0].cards ?? [];
  const [mine] = result.current.model?.mine ?? [];

  act(() => result.current.onUse(preset));
  act(() => result.current.onUse(mine));

  expect(modalNavigation.openModal).toHaveBeenNthCalledWith(1, "routines_new", {
    presetKey: "PET_DOG",
  });
  expect(modalNavigation.openModal).toHaveBeenNthCalledWith(2, "routines_new", {
    templateId: "t-1",
  });
});

it("SHOULD open New routine without a param", () => {
  const { result } = setup();

  act(() => result.current.onNew());

  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_new");
});

it("SHOULD disable rename AND delete of a read-only template, and open the rename modal", () => {
  const { result } = setup();
  const [mine] = result.current.model?.mine ?? [];
  const items = result.current.menuItems(mine);

  expect(items.map((item) => item.key)).toEqual(["use", "rename", "delete"]);
  expect(items[1].disabled).toBe(true);
  expect(items[2].disabled).toBe(true);
  expect(items[2].destructive).toBe(true);

  items[1].onPress();

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "routines_template_edit",
    { id: "t-1" },
  );
});

it("SHOULD toggle the menu AND close it", () => {
  const { result } = setup();

  act(() => result.current.onMenu("t-1"));
  expect(result.current.menuFor).toBe("t-1");

  act(() => result.current.onMenu("t-1"));
  expect(result.current.menuFor).toBeNull();

  act(() => result.current.onMenu("t-2"));
  act(() => result.current.onMenuClose());
  expect(result.current.menuFor).toBeNull();
});

it("SHOULD confirm a delete, call the use case AND invalidate the templates on success", () => {
  const { rerender, result } = setup();
  const [mine] = result.current.model?.mine ?? [];

  act(() => result.current.menuItems(mine)[2].onPress());

  expect(result.current.deleting).toEqual({ id: "t-1", name: "My ABC" });

  act(() => result.current.onDeleteConfirm());

  expect(mutate).toHaveBeenCalledWith("t-1");

  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    reset,
    status: "success",
  } as never);
  rerender({});

  expect(invalidateRoutineTemplates).toHaveBeenCalled();
  expect(result.current.deleting).toBeNull();
});

it("SHOULD cancel a delete", () => {
  const { result } = setup();
  const [mine] = result.current.model?.mine ?? [];

  act(() => result.current.menuItems(mine)[2].onPress());
  act(() => result.current.onDeleteCancel());

  expect(result.current.deleting).toBeNull();
});

it("SHOULD show the error key of a refused delete", () => {
  const { result } = setup(
    {},
    { data, error: null, isFetching: false },
    { error: new RoutineRefused("ROUTINE_ARCHIVED") },
  );

  expect(result.current.actionError).toBe("routines.errors.ROUTINE_ARCHIVED");
});

it("SHOULD report loading AND an error without data", () => {
  expect(
    setup({}, { data: undefined, error: null, isFetching: true }).result.current
      .isLoading,
  ).toBe(true);
  expect(
    setup({}, { data: undefined, error: new Error("x"), isFetching: false })
      .result.current.errorKey,
  ).toBe("routines.templates.error");
});

it("SHOULD go back, or to the list WHEN there is nothing to go back to", () => {
  const { result } = setup();

  jest.mocked(router.canGoBack).mockReturnValue(true);
  act(() => result.current.onBack());
  expect(router.back).toHaveBeenCalled();

  jest.mocked(router.canGoBack).mockReturnValue(false);
  act(() => result.current.onBack());
  expect(router.replace).toHaveBeenCalledWith("/routines");
});

it("SHOULD run the delete use case, retry the query AND open the review from the menu use item", async () => {
  const refetch = jest.fn();
  const { result } = setup(
    {},
    { data, error: null, isFetching: false, refetch },
  );
  const { useCases } = jest.requireMock("@application/useCases");
  const options = jest.mocked(useMutation).mock.calls[0][0] as unknown as {
    fetch: (id: string) => Promise<unknown>;
  };
  const [mine] = result.current.model?.mine ?? [];

  await options.fetch("t-1");
  await result.current.onRetry();
  result.current.menuItems(mine)[0].onPress();

  expect(useCases.deleteRoutineTemplateUseCase.execute).toHaveBeenCalledWith(
    "t-1",
  );
  expect(refetch).toHaveBeenCalled();
  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_new", {
    templateId: "t-1",
  });
});

it("SHOULD not delete WHEN nothing is awaiting confirmation AND tolerate a user with no profile", () => {
  setup();
  jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
  const { result } = renderHook(() => useTemplatesViewModel());

  act(() => result.current.onDeleteConfirm());

  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.filter).toBe("ALL");
});
