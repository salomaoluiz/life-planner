import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import invalidateRoutineTemplates from "@screens/Routine/hooks/invalidateRoutineTemplates";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";

import useTemplateEditViewModel from "./useTemplateEditViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useRoutineTemplates");
jest.mock("@screens/Routine/hooks/invalidateRoutineTemplates", () => jest.fn());
jest.mock("@application/useCases", () => ({
  useCases: {
    updateRoutineTemplateUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const mutate = jest.fn();

function setup(mutation: Record<string, unknown> = {}) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "t-1" });
  jest.mocked(useRoutineTemplates).mockReturnValue({
    data: {
      items: [{ description: "Old", id: "t-1", name: "Dog care" }],
    },
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useTemplateEditViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD start from the cached template AND save the trimmed values", () => {
  const { result } = setup();

  expect(result.current.name).toBe("Dog care");
  expect(result.current.description).toBe("Old");

  act(() => result.current.onNameChange("  Cat care "));
  act(() => result.current.onDescriptionChange("   "));
  act(() => result.current.onSave());

  expect(mutate).toHaveBeenCalledWith({ description: null, name: "Cat care" });
});

it("SHOULD not save an empty name", () => {
  const { result } = setup();

  act(() => result.current.onNameChange("  "));
  act(() => result.current.onSave());

  expect(result.current.canSave).toBe(false);
  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD invalidate the templates AND close on success", () => {
  setup({ status: "success" });

  expect(invalidateRoutineTemplates).toHaveBeenCalled();
  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD flag a taken name AND keep another error for the line", () => {
  expect(
    setup({ error: new RoutineRefused("ROUTINE_TEMPLATE_NAME_TAKEN") }).result
      .current.nameTaken,
  ).toBe(true);

  const other = setup({ error: new RoutineRefused("ROUTINE_ARCHIVED") }).result
    .current;

  expect(other.nameTaken).toBe(false);
  expect(other.formError).toBe("routines.errors.ROUTINE_ARCHIVED");
});

it("SHOULD keep a non-empty description trimmed WHEN saving AND start empty WHEN the cached description is null", async () => {
  const { result } = setup();

  act(() => result.current.onDescriptionChange("  Daily care "));
  act(() => result.current.onSave());

  expect(mutate).toHaveBeenCalledWith({
    description: "Daily care",
    name: "Dog care",
  });

  jest.mocked(useRoutineTemplates).mockReturnValue({
    data: { items: [{ description: null, id: "t-1", name: "Dog care" }] },
  } as never);
  const second = renderHook(() => useTemplateEditViewModel());

  expect(second.result.current.description).toBe("");
});

it("SHOULD run the update use case WHEN the mutation fetches", async () => {
  setup();
  const { useCases } = jest.requireMock("@application/useCases");
  const options = jest.mocked(useMutation).mock.calls[0][0] as unknown as {
    fetch: (payload: { description: null; name: string }) => Promise<unknown>;
  };

  await options.fetch({ description: null, name: "Cat" });

  expect(useCases.updateRoutineTemplateUseCase.execute).toHaveBeenCalledWith({
    description: null,
    id: "t-1",
    name: "Cat",
  });
});
