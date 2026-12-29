import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useTaskTurns from "@screens/Routine/hooks/useTaskTurns";
import { localToday } from "@screens/Routine/models/dates";

import useTaskTurnsViewModel from "./useTaskTurnsViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@application/providers/user");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useRoutineMembers");
jest.mock("@screens/Routine/hooks/useTaskTurns");
jest.mock("@application/useCases", () => ({
  useCases: { cancelSwapRequestUseCase: { execute: jest.fn() } },
}));

const today = localToday();
const task = {
  familyId: "f-1",
  id: "t-1",
  name: "Dishes",
  routineId: "r-1",
  routineName: "Kitchen",
  time: { kind: "ANY" },
  weight: 2,
};
function override(source: string, userId: string) {
  return {
    changedAt: "",
    changedById: null,
    dueDate: today,
    previousUserId: null,
    reason: null,
    source,
    taskId: "t-1",
    userId,
  };
}
const rows = [
  {
    canRequest: true,
    dueDate: today,
    override: null,
    ownerUserId: "u-1",
    request: { id: "q-1", status: "OPEN" },
  },
  {
    canRequest: true,
    dueDate: "2999-01-02",
    override: override("DIRECT", "u-2"),
    ownerUserId: "u-2",
    request: null,
  },
  {
    canRequest: true,
    dueDate: "2999-01-03",
    override: override("REQUEST", "gone"),
    ownerUserId: "gone",
    request: null,
  },
  {
    canRequest: false,
    dueDate: "2999-01-04",
    override: null,
    ownerUserId: null,
    request: { id: "q-2", status: "REFUSED" },
  },
];

function setup(
  turns: Record<string, unknown> = { data: { items: rows, task } },
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ taskId: "t-1" });
  jest.mocked(useUser).mockReturnValue({
    data: { profile: { id: "u-1" } },
  } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [{ isSelf: false, name: "Marina", userId: "u-2" }],
  });
  jest.mocked(useTaskTurns).mockReturnValue(turns as never);

  return renderHook(() => useTaskTurnsViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

it("SHOULD list each date WITH its owner, badge AND menu", () => {
  const { result } = setup();
  const [sent, changed, swapped, nobody] = result.current.rows;

  expect(result.current.subtitle).toContain("routines.turns.subtitle");
  expect(sent.owner).toContain("routines.turns.owner");
  expect(sent.badge).toBe("routines.swap.row.sent");
  expect(sent.items).toContain("cancel");
  expect(sent.requestId).toBe("q-1");
  expect(changed.badge).toContain("routines.swap.row.changed");
  expect(swapped.badge).toContain("routines.swap.row.swapped");
  expect(swapped.owner).toContain("routines.turns.owner");
  expect(nobody.owner).toBe("routines.turns.nobody");
  expect(nobody.badge).toBeNull();
  expect(result.current.isEmpty).toBe(false);
  expect(result.current.isLoading).toBeFalsy();
});

it("SHOULD open the change modal AND the pass or swap modal one tick after closing", async () => {
  const { result } = setup();

  await act(async () => result.current.onAction("change", "2999-01-02"));
  await act(async () => result.current.onAction("swap", "2999-01-02"));
  await act(async () => result.current.onAction("pass", "2999-01-02"));
  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(3);
  expect(modalNavigation.openModal).not.toHaveBeenCalled();

  act(() => jest.runAllTimers());
  expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
    1,
    "routines_change_owner",
    { dueDate: "2999-01-02", taskId: "t-1" },
  );
  expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
    2,
    "routines_swap_request",
    { dueDate: "2999-01-02", kind: "SWAP", taskId: "t-1" },
  );
  expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
    3,
    "routines_swap_request",
    { dueDate: "2999-01-02", kind: "PASS", taskId: "t-1" },
  );
});

it("SHOULD cancel an open request AND refetch, but ignore a cancel WITHOUT a request", async () => {
  const { result } = setup();

  await act(async () => result.current.onAction("cancel", today, "q-1"));
  expect(useCases.cancelSwapRequestUseCase.execute).toHaveBeenCalledWith("q-1");
  expect(invalidateRoutines).toHaveBeenCalledTimes(1);

  await act(async () => result.current.onAction("cancel", today));
  expect(useCases.cancelSwapRequestUseCase.execute).toHaveBeenCalledTimes(1);
  expect(modalNavigation.closeModal).not.toHaveBeenCalled();
});

it("SHOULD track the open menu", () => {
  const { result } = setup();

  act(() => result.current.onMenu("2999-01-02"));
  expect(result.current.menuFor).toBe("2999-01-02");
});

it("SHOULD report the loading AND empty states", () => {
  const loading = setup({ data: undefined, isFetching: true });

  expect(loading.result.current.isLoading).toBe(true);
  expect(loading.result.current.rows).toEqual([]);
  expect(loading.result.current.subtitle).toBe("");

  const empty = setup({ data: { items: [], task } });

  expect(empty.result.current.isEmpty).toBe(true);
});

it("SHOULD cope WITH no task id, no profile AND rows that arrive before the task", async () => {
  jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
  jest.mocked(useLocalSearchParams).mockReturnValue({});
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [],
  });
  jest
    .mocked(useTaskTurns)
    .mockReturnValue({ data: { items: [rows[1]], task: undefined } } as never);
  const { result } = renderHook(() => useTaskTurnsViewModel());

  expect(result.current.rows[0].label).toMatch(/ · $/);
  await act(async () => result.current.onAction("change", "2999-01-02"));
  act(() => jest.runAllTimers());
  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "routines_change_owner",
    { dueDate: "2999-01-02", taskId: "" },
  );
});
