import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import invalidateRoutineTemplates from "@screens/Routine/hooks/invalidateRoutineTemplates";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";

import useSaveTemplateViewModel from "./useSaveTemplateViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/useRoutineTemplates");
jest.mock("@screens/Routine/hooks/invalidateRoutineTemplates", () => jest.fn());
jest.mock("@screens/Routine/hooks/routineFlash", () => ({
  setRoutineFlash: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    saveRoutineAsTemplateUseCase: { execute: jest.fn(), uniqueName: "save" },
  },
}));

const owners = [
  { archived: false, id: "u-1", name: "Ana", type: OwnerType.USER },
  { archived: false, id: "f-1", name: "Silva", type: OwnerType.FAMILY },
];
const mutate = jest.fn();

function setup(
  ownerType: OwnerType = OwnerType.USER,
  mutation: Record<string, unknown> = {},
  items: unknown[] = [],
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ routineId: "r-1" });
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: {
      item: {
        description: "Food and walks.",
        id: "r-1",
        name: "Mel's care",
        owner: {
          id: ownerType === OwnerType.USER ? "u-1" : "f-1",
          name: "",
          type: ownerType,
        },
      },
      tasks: [taskOf("t-2", "walk", 4), taskOf("t-1", "Dust", 5)],
    },
  } as never);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest.mocked(useRoutineTemplates).mockReturnValue({
    data: { items },
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useSaveTemplateViewModel());
}

function taskOf(id: string, name: string, weight: number) {
  return {
    frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
    id,
    name,
    startDate: "2026-12-24",
    time: { kind: "ANY" },
    weight,
  };
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD prefill the name, the owner of the routine AND the description, and list the active tasks in the 173 order", () => {
  const { result } = setup(OwnerType.FAMILY);

  expect(result.current.name).toBe("Mel's care");
  expect(result.current.ownerId).toBe("f-1");
  expect(result.current.ownerFamily).toBe(true);
  expect(result.current.description).toBe("Food and walks.");
  expect(result.current.rows.map((row) => row.name)).toEqual(["Dust", "walk"]);
});

it("SHOULD show the weight of a family routine AND the default 2 (Light) for a personal one", () => {
  expect(setup(OwnerType.FAMILY).result.current.rows[0].weightLabel).toBe(
    "routines.tasks.form.weight.5",
  );
  expect(setup(OwnerType.USER).result.current.rows[0].weightLabel).toBe(
    "routines.tasks.form.weight.2",
  );
});

it("SHOULD send the NEW payload with the chosen family owner AND the description", () => {
  const { result } = setup(OwnerType.USER);

  act(() => result.current.onOwnerChange("f-1"));
  act(() => result.current.onSave());

  expect(mutate).toHaveBeenCalledWith({
    input: {
      description: "Food and walks.",
      mode: "NEW",
      name: "Mel's care",
      ownerId: "f-1",
      ownerType: "FAMILY",
    },
    routineId: "r-1",
  });
});

it("SHOULD send only the template id for REPLACE AND disable REPLACE without a writable template", () => {
  const none = setup().result.current;

  expect(none.replaceAvailable).toBe(false);

  const { result } = setup(OwnerType.USER, {}, [
    {
      canWrite: true,
      id: "t-9",
      name: "Old",
      owner: { id: "f-1", name: "Silva", type: OwnerType.FAMILY },
      taskCount: 5,
    },
    { canWrite: false, id: "t-8", name: "Read only", owner: {}, taskCount: 1 },
  ]);

  expect(result.current.targetOptions).toHaveLength(1);

  act(() => result.current.onMode("REPLACE"));
  act(() => result.current.onSave());

  expect(mutate).toHaveBeenCalledWith({
    input: { mode: "REPLACE", templateId: "t-9" },
    routineId: "r-1",
  });
});

it("SHOULD not save with an empty name", () => {
  const { result } = setup();

  act(() => result.current.onNameChange("  "));

  expect(result.current.canSave).toBe(false);
});

it("SHOULD flag a taken name on the field AND keep other errors for the line", () => {
  expect(
    setup(OwnerType.USER, {
      error: new RoutineRefused("ROUTINE_TEMPLATE_NAME_TAKEN"),
    }).result.current.nameTaken,
  ).toBe(true);

  const limit = setup(OwnerType.USER, {
    error: new RoutineRefused("ROUTINE_TEMPLATE_LIMIT"),
  }).result.current;

  expect(limit.nameTaken).toBe(false);
  expect(limit.errorKey).toBe("routines.errors.ROUTINE_TEMPLATE_LIMIT");
});

it("SHOULD invalidate the templates, set the saved toast AND close on success", () => {
  setup(OwnerType.USER, { status: "success" });

  expect(invalidateRoutineTemplates).toHaveBeenCalled();
  expect(setRoutineFlash).toHaveBeenCalledWith({
    message: "routines.saveTemplate.done",
  });
  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD set the replaced toast WHEN a REPLACE succeeds", () => {
  const { rerender, result } = setup(OwnerType.USER, {}, [
    { canWrite: true, id: "t-9", name: "Old", owner: {}, taskCount: 1 },
  ]);

  act(() => result.current.onMode("REPLACE"));
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "success",
  } as never);
  rerender({});

  expect(setRoutineFlash).toHaveBeenCalledWith({
    message: "routines.saveTemplate.replaced",
  });
});

it("SHOULD omit the description WHEN it is blank AND ignore a save that cannot happen", () => {
  const { result } = setup(OwnerType.USER);

  act(() => result.current.onDescriptionChange("  "));
  act(() => result.current.onSave());

  expect(mutate).toHaveBeenCalledWith({
    input: {
      mode: "NEW",
      name: "Mel's care",
      ownerId: "u-1",
      ownerType: "USER",
    },
    routineId: "r-1",
  });

  mutate.mockClear();
  act(() => result.current.onNameChange(" "));
  act(() => result.current.onSave());

  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD not save WHEN there is no owner to save under", () => {
  const { result } = setup(OwnerType.USER);

  jest.mocked(useOwners).mockReturnValue({ data: [] } as never);
  const empty = renderHook(() => useSaveTemplateViewModel());

  act(() => empty.result.current.onSave());

  expect(empty.result.current.ownerId).toBe("");
  expect(empty.result.current.canSave).toBe(false);
  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.ownerChips).toHaveLength(2);
});

it("SHOULD label the owner chips, order same-name tasks by id, fall back the weight AND run the use case", async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ routineId: "r-1" });
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: {
      item: {
        description: null,
        id: "r-1",
        name: "Mel",
        owner: { id: "f-1", name: "", type: OwnerType.FAMILY },
      },
      tasks: [taskOf("b", "Dust", 9), taskOf("a", "dust", 3)],
    },
  } as never);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest
    .mocked(useRoutineTemplates)
    .mockReturnValue({ data: undefined } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
  } as never);
  const { result } = renderHook(() => useSaveTemplateViewModel());

  expect(result.current.rows.map((row) => row.id)).toEqual(["a", "b"]);
  expect(result.current.rows[1].weightLabel).toBe(
    "routines.tasks.form.weight.2",
  );
  expect(result.current.ownerChips.map((chip) => chip.label)).toEqual([
    "routines.form.personal",
    "Silva",
  ]);

  const { useCases } = jest.requireMock("@application/useCases");
  const options = jest.mocked(useMutation).mock.calls[0][0] as unknown as {
    fetch: (payload: unknown) => Promise<unknown>;
  };

  await options.fetch({ routineId: "r-1" });

  expect(useCases.saveRoutineAsTemplateUseCase.execute).toHaveBeenCalledWith({
    routineId: "r-1",
  });
});

it("SHOULD be loading WHEN the routine is not loaded yet AND label a family template with its owner", () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ routineId: "r-1" });
  jest.mocked(useRoutineQuery).mockReturnValue({ data: undefined } as never);
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);
  jest.mocked(useRoutineTemplates).mockReturnValue({
    data: {
      items: [
        {
          canWrite: true,
          id: "t-1",
          name: "Fam",
          owner: { id: "f-1", name: "Silva", type: OwnerType.FAMILY },
          taskCount: 2,
        },
      ],
    },
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
  } as never);
  const { result } = renderHook(() => useSaveTemplateViewModel());

  act(() => result.current.onMode("REPLACE"));
  act(() => result.current.onSave());

  expect(result.current.isLoading).toBe(true);
  expect(result.current.subtitle).toBe("");
  expect(result.current.targetOptions).toHaveLength(1);
  expect(mutate).not.toHaveBeenCalled();
});
