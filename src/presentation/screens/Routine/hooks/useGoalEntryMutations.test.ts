import { act, renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { updateCachedFetcherData } from "@infrastructure/fetcher";

import invalidateRoutines from "./invalidateRoutines";
import useGoalEntryMutations from "./useGoalEntryMutations";

jest.mock("@infrastructure/fetcher");
jest.mock("./invalidateRoutines", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    addRoutineGoalEntryUseCase: { execute: jest.fn() },
    deleteLastRoutineGoalEntryUseCase: { execute: jest.fn() },
    deleteRoutineGoalEntryUseCase: { execute: jest.fn() },
  },
}));

const notify = jest.fn();
const sample = {
  items: [
    {
      dueDate: "2026-12-24",
      goal: { goal: 8, step: 1, total: 5, unit: "GLASSES" },
      state: "PENDING",
      taskId: "t-1",
    },
  ],
  previous: [],
  upcoming: [],
  weekGoals: [],
};

// The total a day patch (the n-th call on the day key) gives to the sample.
function totalAfter(call: number): number {
  const calls = jest
    .mocked(updateCachedFetcherData)
    .mock.calls.filter(([key]) => key.join("/") === "routines/day");

  return (calls[call][1] as (data: unknown, k: unknown[]) => typeof sample)(
    sample,
    [],
  ).items[0].goal.total;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD send two quick taps with different client ids AND patch each one", async () => {
  jest.mocked(useCases.addRoutineGoalEntryUseCase.execute).mockResolvedValue({
    day: {},
    entry: {},
  } as never);
  const { result } = renderHook(() =>
    useGoalEntryMutations({ notify, today: "2026-12-24" }),
  );

  await act(async () => {
    await Promise.all([
      result.current.add({ amount: 1, dueDate: "2026-12-24", taskId: "t-1" }),
      result.current.add({ amount: 2, dueDate: "2026-12-24", taskId: "t-1" }),
    ]);
  });

  const calls = jest.mocked(useCases.addRoutineGoalEntryUseCase.execute).mock
    .calls;

  expect(calls).toHaveLength(2);
  expect(calls[0][0].clientId).not.toBe(calls[1][0].clientId);
  expect(totalAfter(0)).toBe(6);
  expect(totalAfter(1)).toBe(7);
  expect(invalidateRoutines).toHaveBeenCalledTimes(1);
});

it("SHOULD roll the total back AND say it was not logged when the write fails", async () => {
  jest
    .mocked(useCases.addRoutineGoalEntryUseCase.execute)
    .mockRejectedValue(new Error("offline"));
  const { result } = renderHook(() =>
    useGoalEntryMutations({ notify, today: "2026-12-24" }),
  );

  await act(async () => {
    await result.current.add({
      amount: 1,
      dueDate: "2026-12-24",
      taskId: "t-1",
    });
  });

  expect(totalAfter(0)).toBe(6);
  expect(totalAfter(1)).toBe(4);
  expect(notify).toHaveBeenCalledWith("routines.goal.notLogged");
});

it("SHOULD take the total of the day the API answers on undo", async () => {
  jest
    .mocked(useCases.deleteLastRoutineGoalEntryUseCase.execute)
    .mockResolvedValue({ day: { total: 7 }, removedEntryId: "e-1" } as never);
  const { result } = renderHook(() =>
    useGoalEntryMutations({ notify, today: "2026-12-24" }),
  );

  await act(async () => {
    await result.current.undoLast("t-1", "2026-12-24");
  });

  expect(
    useCases.deleteLastRoutineGoalEntryUseCase.execute,
  ).toHaveBeenCalledWith({ dueDate: "2026-12-24", taskId: "t-1" });
  expect(totalAfter(1)).toBe(7);
});

it("SHOULD delete one entry AND drop its amount", async () => {
  jest
    .mocked(useCases.deleteRoutineGoalEntryUseCase.execute)
    .mockResolvedValue({ day: {}, undoneMark: false } as never);
  const { result } = renderHook(() =>
    useGoalEntryMutations({ notify, today: "2026-12-24" }),
  );

  await act(async () => {
    await result.current.remove("e-1", "t-1", "2026-12-24", 2);
  });

  expect(useCases.deleteRoutineGoalEntryUseCase.execute).toHaveBeenCalledWith(
    "e-1",
  );
  expect(totalAfter(0)).toBe(3);
});
