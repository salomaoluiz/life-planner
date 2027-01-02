import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import useGoalDay from "@screens/Routine/hooks/useGoalDay";
import useGoalEntryMutations from "@screens/Routine/hooks/useGoalEntryMutations";
import useIsOnline from "@screens/Routine/hooks/useIsOnline";

import useGoalEntryViewModel from "./useGoalEntryViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@screens/Routine/hooks/useGoalDay");
jest.mock("@screens/Routine/hooks/useGoalEntryMutations");
jest.mock("@screens/Routine/hooks/useIsOnline");

const add = jest.fn();
const remove = jest.fn();
const view = {
  allowedDates: ["2026-12-24", "2026-12-23"],
  day: {
    canLog: true,
    dueDate: "2026-12-24",
    entryCount: 1,
    goal: 8,
    state: "IN_PROGRESS",
    taskId: "t-1",
    total: 3,
    unit: "GLASSES",
  },
  entries: [{ amount: 3, id: "e-1", loggedAt: "2026-12-24T11:00:00.000Z" }],
};

function setup(data: unknown = view, params: Record<string, string> = {}) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    dueDate: "2026-12-24",
    step: "1",
    taskId: "t-1",
    taskName: "Water",
    ...params,
  });
  jest.mocked(useIsOnline).mockReturnValue(true);
  jest.mocked(useGoalDay).mockReturnValue({
    data,
    error: undefined,
    isFetching: false,
    refetch: jest.fn(),
  } as never);
  jest
    .mocked(useGoalEntryMutations)
    .mockReturnValue({ add, remove, undoLast: jest.fn() });

  return renderHook(() => useGoalEntryViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD build the pills, the chips from the step AND the entries", () => {
  const { result } = setup(view, { step: "0.5" });

  expect(result.current.dayPills.map((pill) => pill.date)).toEqual([
    "2026-12-24",
    "2026-12-23",
  ]);
  expect(result.current.chips.map((chip) => chip.amount)).toEqual([
    0.5, 1, 1.5, 2.5,
  ]);
  expect(result.current.entries).toHaveLength(1);
  expect(result.current.taskName).toBe("Water");
});

it("SHOULD log a chip for the selected day", () => {
  const { result } = setup();

  act(() => result.current.onAddChip(2));

  expect(add).toHaveBeenCalledWith({
    amount: 2,
    dueDate: "2026-12-24",
    taskId: "t-1",
  });
});

it("SHOULD keep Log disabled while empty, and say why a decimal is refused", () => {
  const { result } = setup();

  expect(result.current.submitDisabled).toBe(true);

  act(() => result.current.onAmountChange("1,5"));

  expect(result.current.submitDisabled).toBe(true);
  expect(result.current.amountError).toContain("routines.goal.integerOnly");

  act(() => result.current.onAmountChange("2"));

  expect(result.current.submitDisabled).toBe(false);
  expect(result.current.amountError).toBeUndefined();
});

it("SHOULD log the typed amount AND clear the field", () => {
  const { result } = setup();

  act(() => result.current.onAmountChange("2"));
  act(() => result.current.onSubmit());

  expect(add).toHaveBeenCalledWith(expect.objectContaining({ amount: 2 }));
  expect(result.current.amountText).toBe("");
});

it("SHOULD delete an entry with its amount", () => {
  const { result } = setup();

  act(() => result.current.onRemove("e-1", 3));

  expect(remove).toHaveBeenCalledWith("e-1", "t-1", "2026-12-24", 3);
});

it("SHOULD switch the day AND clear the typed amount", () => {
  const { result } = setup();

  act(() => result.current.onAmountChange("2"));
  act(() => result.current.onDayChange("2026-12-23"));

  expect(result.current.selectedDate).toBe("2026-12-23");
  expect(result.current.amountText).toBe("");
});

it("SHOULD not log on a day that takes no entries", () => {
  const { result } = setup({ ...view, day: { ...view.day, canLog: false } });

  act(() => result.current.onAmountChange("2"));
  act(() => result.current.onSubmit());

  expect(result.current.canLog).toBe(false);
  expect(add).not.toHaveBeenCalled();
});
