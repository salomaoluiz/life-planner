import { act, renderHook } from "@testing-library/react-native";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useMembersByUser from "@screens/Routine/hooks/useMembersByUser";
import useOccurrenceParam from "@screens/Routine/hooks/useOccurrenceParam";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";

import useSkipViewModel from "./useSkipViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useMembersByUser");
jest.mock("@screens/Routine/hooks/useOccurrenceParam");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@application/useCases", () => ({
  useCases: {
    setRoutineMarkUseCase: { execute: jest.fn(), uniqueName: "set-mark" },
  },
}));

const mutate = jest.fn();

const occurrence = {
  dueDate: "2026-12-21",
  mark: null,
  routineId: "r-1",
  state: "PENDING",
  task: {
    assigneeIds: ["u-1", "u-2"],
    frequencyKind: "INTERVAL",
    name: "Walk the dog",
    time: { kind: "EXACT", time: "15:00" },
  },
  taskId: "t-1",
  week: null,
};

const familyRef = {
  color: "#0E6B4F",
  icon: "home",
  name: "Dog care",
  owner: { id: "f-1", name: "Family", type: OwnerType.FAMILY },
  readOnly: false,
};

function setup(
  mutation: Record<string, unknown> = {},
  param: Record<string, unknown> = {},
) {
  jest.mocked(useOccurrenceParam).mockReturnValue({
    isLoading: false,
    occurrence,
    params: {},
    ref: familyRef,
    ...param,
  } as never);
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: {
      tasks: [
        {
          frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
          id: "t-1",
          startDate: "2026-12-01",
        },
      ],
    },
  } as never);
  jest.mocked(useMembersByUser).mockReturnValue(
    new Map([
      ["u-1", { name: "Ana" }],
      ["u-2", { name: "Marina" }],
    ]),
  );
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);
  jest.mocked(useQuery).mockReturnValue({} as never);

  return renderHook(() => useSkipViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD describe the occurrence: the date and time, the assignees AND the frequency", () => {
  const { result } = setup();

  expect(result.current.name).toBe("Walk the dog");
  expect(result.current.occurrenceLine).toContain("routines.skip.occurrence");
  expect(result.current.assigneesLine).toContain("routines.skip.assigneesAny");
  expect(result.current.assigneesLine).toContain("Ana, Marina");
  expect(result.current.frequencyLine).toContain("routines.skip.frequency");
  expect(result.current.routine?.line).toBe("Dog care · Family");
});

it("SHOULD toggle one chip: a second tap clears it AND another replaces it", () => {
  const { result } = setup();

  act(() => result.current.onReasonChange(["NO_TIME"]));
  expect(result.current.reasonKey).toBe("NO_TIME");

  act(() => result.current.onReasonChange(["NO_TIME", "TRAVELING"]));
  expect(result.current.reasonKey).toBe("TRAVELING");

  act(() => result.current.onReasonChange([]));
  expect(result.current.reasonKey).toBeUndefined();
});

it("SHOULD stop the text at 200 characters AND count it", () => {
  const { result } = setup();

  act(() => result.current.onTextChange("x".repeat(205)));

  expect(result.current.text).toHaveLength(200);
  expect(result.current.counter).toBe('routines.skip.counter {"count":200}');
});

it("SHOULD skip with the chip AND the text of the occurrence", () => {
  const { result } = setup();

  act(() => result.current.onReasonChange(["NOT_NEEDED"]));
  act(() => result.current.onTextChange("Rain"));
  act(() => result.current.onSubmit());

  expect(mutate).toHaveBeenCalledWith({
    dueDate: "2026-12-21",
    skipReason: "Rain",
    skipReasonKey: "NOT_NEEDED",
    taskId: "t-1",
  });
});

it("SHOULD refresh AND close WHEN the skip is saved", () => {
  setup({ status: "success" });

  expect(invalidateRoutines).toHaveBeenCalled();
  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD map a refusal to its message", () => {
  const { result } = setup({
    error: new RoutineRefused("SKIP_REASON_TOO_LONG"),
  });

  expect(result.current.errorKey).toBe("routines.errors.SKIP_REASON_TOO_LONG");
});

it("SHOULD send the mark as a skip through the use case", async () => {
  setup();
  const fetch = jest.mocked(useMutation).mock.calls[0][0].fetch;

  await fetch({
    dueDate: "2026-12-21",
    skipReasonKey: "NO_TIME",
    taskId: "t-1",
  } as never);

  expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-12-21",
    input: {
      skipReason: undefined,
      skipReasonKey: "NO_TIME",
      status: "SKIPPED",
    },
    taskId: "t-1",
  });
});

function withAssignees(assigneeIds: string[]) {
  return {
    occurrence: { ...occurrence, task: { ...occurrence.task, assigneeIds } },
  };
}

it("SHOULD name a single assignee, a former member AND the any-member case", () => {
  expect(
    setup({}, withAssignees(["u-1"])).result.current.assigneesLine,
  ).toContain("routines.skip.assignees ");
  expect(
    setup({}, withAssignees(["u-gone"])).result.current.assigneesLine,
  ).toContain("routines.formerMember");
  expect(setup({}, withAssignees([])).result.current.assigneesLine).toBe(
    "routines.skip.anyMember",
  );
});

it("SHOULD show no assignees line AND only the routine name for a personal routine", () => {
  const { result } = setup(
    {},
    {
      ref: {
        ...familyRef,
        owner: { id: "u-1", name: "", type: OwnerType.USER },
      },
    },
  );

  expect(result.current.assigneesLine).toBe("");
  expect(result.current.routine?.line).toBe("Dog care");
  expect(useMembersByUser).toHaveBeenCalledWith([]);
});

it("SHOULD stay empty AND not write WHEN the occurrence is not loaded", () => {
  const { result } = setup(
    {},
    {
      isLoading: true,
      occurrence: undefined,
      params: { routineId: "r-9" },
      ref: undefined,
    },
  );

  expect(useRoutineQuery).toHaveBeenCalledWith("r-9");
  expect(result.current.name).toBe("");
  expect(result.current.occurrenceLine).toBe("");
  expect(result.current.assigneesLine).toBe("");
  expect(result.current.routine).toBeUndefined();

  act(() => result.current.onSubmit());
  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD leave the frequency line empty WHEN the routine detail has no such task", () => {
  setup();
  jest
    .mocked(useRoutineQuery)
    .mockReturnValue({ data: { tasks: [{ id: "other" }] } } as never);

  const { result } = renderHook(() => useSkipViewModel());

  expect(result.current.frequencyLine).toBe("");
});
