import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";

import { routineFixture, taskFixture } from "../../../mocks/fixtures";
import useTaskFormViewModel from "./useTaskFormViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/useRoutineMembers");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => {
  function useCase(name: string) {
    return { execute: jest.fn(), uniqueName: name };
  }

  return {
    useCases: {
      archiveRoutineTaskUseCase: useCase("archive"),
      createRoutineTaskUseCase: useCase("create"),
      deleteRoutineTaskUseCase: useCase("delete"),
      updateRoutineTaskUseCase: useCase("update"),
    },
  };
});

const mutate = jest.fn();
const family = routineFixture();
const personal = routineFixture({
  owner: { id: "u-1", name: "", type: "USER" as never },
});

function setup(
  params: Record<string, string> = { routineId: "r-1" },
  mutation: Record<string, unknown> = {},
  item = family,
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: { archivedTasks: [], item, tasks: [taskFixture()] },
  } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [{ isSelf: true, name: "Ana", userId: "u-1" }],
  });
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useTaskFormViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD not save WITHOUT a name", () => {
  const { result } = setup();

  act(() => result.current.onSave());

  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.triedSave).toBe(true);
  expect(result.current.isFamily).toBe(true);
});

it("SHOULD create the task with its frequency, time AND assignees", () => {
  const { result } = setup();

  act(() => {
    result.current.onNameChange("Dishes");
    result.current.onAssigneesChange(["u-1"]);
    result.current.onTimeChoiceChange("exact");
    result.current.onTimeTextChange("2000");
  });
  act(() => result.current.onSave());

  expect(mutate).toHaveBeenCalledWith(
    expect.objectContaining({
      assigneeIds: ["u-1"],
      frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
      name: "Dishes",
      time: { kind: "EXACT", time: "20:00" },
    }),
  );
});

it("SHOULD send no assignee on a personal routine", () => {
  const { result } = setup({ routineId: "r-1" }, {}, personal);

  act(() => {
    result.current.onNameChange("Pills");
    result.current.onAssigneesChange(["u-1"]);
  });
  act(() => result.current.onSave());

  expect(result.current.isFamily).toBe(false);
  expect(mutate).toHaveBeenCalledWith(
    expect.objectContaining({ assigneeIds: [] }),
  );
});

it("SHOULD start from the stored task WHEN editing AND build the summary", () => {
  const { result } = setup({ id: "t-1", routineId: "r-1" });

  expect(result.current.isEditing).toBe(true);
  expect(result.current.state.name).toBe("Take out the trash");
  expect(result.current.state.frequency).toBe("weekdays");
  expect(result.current.summaryLine).toContain("20:00");
  expect(result.current.detailLine).toContain("routines.task.next");
});

it("SHOULD archive AND delete the task WHEN editing, after a confirmation", () => {
  const { result } = setup({ id: "t-1", routineId: "r-1" });

  act(() => result.current.onArchive());
  expect(mutate).toHaveBeenCalledWith("t-1");

  act(() => result.current.onDeleteRequest());
  expect(result.current.confirmDelete).toBe(true);
  act(() => result.current.onDeleteConfirm());
  expect(mutate).toHaveBeenCalledTimes(2);
  act(() => result.current.onDeleteCancel());
  expect(result.current.confirmDelete).toBe(false);
});

it("SHOULD close WHEN the write succeeded", () => {
  setup({ routineId: "r-1" }, { status: "success" });

  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD put a taken name under the name AND other refusals under the form", () => {
  expect(
    setup(
      { routineId: "r-1" },
      { error: new RoutineRefused("TASK_NAME_TAKEN") },
    ).result.current,
  ).toMatchObject({ formError: undefined, nameTaken: true });
  expect(
    setup({ routineId: "r-1" }, { error: new RoutineRefused("TASK_LIMIT") })
      .result.current,
  ).toMatchObject({
    formError: "routines.errors.TASK_LIMIT",
    nameTaken: false,
  });
});

it("SHOULD toggle the date range line AND run the use cases through the mutations", async () => {
  const { useCases } = jest.requireMock("@application/useCases");
  const { result } = setup({ id: "t-1", routineId: "r-1" });

  act(() => result.current.onRangeToggle());
  expect(result.current.rangeOpen).toBe(true);

  const calls = jest.mocked(useMutation).mock.calls;
  const input = {
    frequency: { kind: "ONCE" },
    name: "A",
    startDate: "2026-12-28",
    time: { kind: "ANY" },
  } as never;

  await calls[0][0].fetch(input);
  await calls[1][0].fetch("t-1" as never);
  await calls[2][0].fetch("t-1" as never);

  expect(useCases.updateRoutineTaskUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({ id: "t-1", name: "A" }),
  );
  expect(useCases.archiveRoutineTaskUseCase.execute).toHaveBeenCalledWith(
    "t-1",
  );
  expect(useCases.deleteRoutineTaskUseCase.execute).toHaveBeenCalledWith("t-1");

  jest.mocked(useMutation).mockClear();
  setup();
  await jest.mocked(useMutation).mock.calls[0][0].fetch(input);
  expect(useCases.createRoutineTaskUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({ name: "A", routineId: "r-1" }),
  );
});
