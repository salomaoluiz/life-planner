import { act, renderHook } from "@testing-library/react-native";

import useRoutinePointsLedger from "@screens/Routine/hooks/useRoutinePointsLedger";

import usePointsLedgerModel from "./usePointsLedgerModel";

jest.mock("@screens/Routine/hooks/useRoutinePointsLedger");
jest.mock("@screens/Routine/models/dates", () => ({
  ...jest.requireActual("@screens/Routine/models/dates"),
  localToday: () => "2026-12-24",
}));

const loadMore = jest.fn();

function setup() {
  jest.mocked(useRoutinePointsLedger).mockReturnValue({
    hasMore: true,
    isError: false,
    isLoading: false,
    items: [
      {
        date: "2026-12-24",
        kind: "EARNED",
        points: 35,
        routineName: "House",
        taskId: "t-1",
        taskName: "Bathroom",
        weight: 4,
      },
    ],
    loadingMore: false,
    loadMore,
    retry: jest.fn(),
    summary: { earned: 35, reserved: 0, spent: 0 },
  } as never);

  return renderHook(() => usePointsLedgerModel("f-1"));
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD start on the current month with the lines AND the summary", () => {
  const { result } = setup();

  expect(useRoutinePointsLedger).toHaveBeenCalledWith("f-1", "2026-12");
  expect(result.current.monthLabel).toBe("December 2026");
  expect(result.current.lines[0].pointsText).toBe("+35");
  expect(result.current.summary).toContain("routines.points.ledger.summary");
  expect(result.current.canNext).toBe(false);
  expect(result.current.canPrev).toBe(true);
});

it("SHOULD move the month back AND forth AND load more", () => {
  const { result } = setup();

  act(() => result.current.onPrev());

  expect(useRoutinePointsLedger).toHaveBeenLastCalledWith("f-1", "2026-11");
  expect(result.current.canNext).toBe(true);

  act(() => result.current.onNext());
  act(() => result.current.onLoadMore());

  expect(useRoutinePointsLedger).toHaveBeenLastCalledWith("f-1", "2026-12");
  expect(loadMore).toHaveBeenCalled();
});
