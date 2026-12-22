import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";

import { act, renderHook } from "@tests";

import { useMutation } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";

import { summary, tripGoal } from "../mocks/goal.mocks";
import useGoalsListViewModel from "./useGoalsListViewModel";

jest.mock("@react-navigation/native", () => ({ useIsFocused: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwnerScopedQuery");
jest.mock("@screens/Navigation/hooks/useModalNavigation", () => ({
  __esModule: true,
  default: () => ({ openModal: mockOpenModal }),
}));
jest.mock("@screens/Financial/hooks/invalidateFinanceData", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getFinancialGoalsUseCase: { execute: jest.fn() },
    updateFinancialGoalUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const mockOpenModal = jest.fn();
const refetch = jest.fn();
const mutate = jest.fn();
let mutationStatus = "idle";
const list = {
  items: [summary],
  totals: {
    cameInThisMonth: 1,
    leftThisMonth: 2,
    neededThisMonth: 3,
    openItems: 1,
    saved: 4,
    target: 5,
  },
  tripGoals: [tripGoal],
};

function given(data: unknown = list) {
  jest.mocked(useIsFocused).mockReturnValue(true);
  jest.mocked(useOwnerScopedQuery).mockReturnValue({
    data,
    error: null,
    isFetching: false,
    refetch,
  } as never);
  jest.mocked(useMutation).mockImplementation((() => ({
    error: null,
    mutate,
    status: mutationStatus,
  })) as never);
}

beforeEach(() => {
  jest.clearAllMocks();
  mutationStatus = "idle";
  given();
});

it("SHOULD expose the goals, the trip goals AND the totals, refetching WHEN focused", () => {
  const { result } = renderHook(() => useGoalsListViewModel());

  expect(result.current.items).toEqual([summary]);
  expect(result.current.tripGoals).toEqual([tripGoal]);
  expect(result.current.totals?.saved).toBe(4);
  expect(result.current.isEmpty).toBe(false);
  expect(result.current.isLoading).toBe(false);
  expect(result.current.tab).toBe("active");
  expect(refetch).toHaveBeenCalled();
});

it("SHOULD say it is empty WHEN there are no goals AND no trip goals", () => {
  given({ ...list, items: [], tripGoals: [] });

  expect(renderHook(() => useGoalsListViewModel()).result.current.isEmpty).toBe(
    true,
  );
});

it("SHOULD show loading WHILE the first answer is fetched", () => {
  jest.mocked(useOwnerScopedQuery).mockReturnValue({
    data: undefined,
    error: null,
    isFetching: true,
    refetch,
  } as never);

  const { result } = renderHook(() => useGoalsListViewModel());

  expect(result.current.isLoading).toBe(true);
  expect(result.current.items).toEqual([]);
});

it("SHOULD switch the tab", () => {
  const { result } = renderHook(() => useGoalsListViewModel());

  act(() => result.current.onTabChange("archived"));

  expect(result.current.tab).toBe("archived");
});

it("SHOULD open a goal, a trip, the new form AND the form on the deadline", () => {
  const { result } = renderHook(() => useGoalsListViewModel());

  result.current.onOpen("goal-1");
  result.current.onOpenTrip("trip-1");
  result.current.onNew();
  result.current.onChangeDeadline("goal-1");

  expect(router.push).toHaveBeenCalledWith("/financial/goals/detail/goal-1");
  expect(router.push).toHaveBeenCalledWith("/travel/trip/trip-1");
  expect(mockOpenModal).toHaveBeenCalledWith("goal_form");
  expect(mockOpenModal).toHaveBeenCalledWith("goal_form", {
    focus: "deadline",
    id: "goal-1",
  });
});

it("SHOULD archive AND reactivate through the update", () => {
  const { result } = renderHook(() => useGoalsListViewModel());

  result.current.onArchive("goal-1");
  result.current.onReactivate("goal-1");

  expect(mutate).toHaveBeenCalledWith({ archived: true, id: "goal-1" });
  expect(mutate).toHaveBeenCalledWith({ archived: false, id: "goal-1" });
});

it("SHOULD refresh the finance data WHEN the update succeeds", () => {
  mutationStatus = "success";

  renderHook(() => useGoalsListViewModel());

  expect(invalidateFinanceData).toHaveBeenCalled();
});

it("SHOULD refetch on refresh AND retry", async () => {
  const { result } = renderHook(() => useGoalsListViewModel());

  await result.current.onRefresh();
  await result.current.onRetry();

  expect(refetch).toHaveBeenCalled();
});
