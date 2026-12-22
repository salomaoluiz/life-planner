import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, render } from "@tests";

import FinancialGoals from "./";
import { useGoalsListViewModel } from "./hooks";
import { summary, tripGoal } from "./mocks/goal.mocks";
import goalsTestIds from "./testIds";

jest.mock("./hooks");

const base: ReturnType<typeof useGoalsListViewModel> = {
  errorMessage: undefined,
  errorMessageKey: undefined,
  isEmpty: false,
  isLoading: false,
  isRefreshing: false,
  items: [summary],
  languageTag: "pt-BR",
  onArchive: jest.fn(),
  onChangeDeadline: jest.fn(),
  onNew: jest.fn(),
  onOpen: jest.fn(),
  onOpenTrip: jest.fn(),
  onReactivate: jest.fn(),
  onRefresh: jest.fn(),
  onRetry: jest.fn(),
  onTabChange: jest.fn(),
  tab: "active",
  today: "2026-12-03",
  totals: {
    cameInThisMonth: 50000,
    leftThisMonth: 88500,
    neededThisMonth: 138500,
    openItems: 1,
    saved: 1250000,
    target: 3000000,
  },
  tripGoals: [tripGoal],
};

function hasMatch(pattern: RegExp) {
  return screen.queryAllByText(pattern).length > 0;
}

function setup(overrides: Partial<typeof base> = {}) {
  jest.mocked(useGoalsListViewModel).mockReturnValue({ ...base, ...overrides });

  return render(<FinancialGoals />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the tiles, one goal card with its numbers AND the trip card", () => {
  setup();

  expect(screen.getByTestId(goalsTestIds.tiles)).toBeOnTheScreen();
  expect(screen.getByTestId(goalsTestIds.card("goal-1"))).toBeOnTheScreen();
  expect(screen.getByTestId(goalsTestIds.tripCard("trip-1"))).toBeOnTheScreen();
  expect(hasText("Emergency")).toBe(true);
  expect(hasText("Savings + Bond")).toBe(true);
  expect(hasText("financial.goals.state.onTrack")).toBe(true);
  expect(hasText("financial.goals.tiles.saved")).toBe(true);
  expect(hasText("financial.goals.tripMeta")).toBe(true);
  expect(hasText("financial.goals.tripState.behind")).toBe(true);
});

it("SHOULD open a card, a trip card, the new goal AND switch the tab", () => {
  const onNew = jest.fn();
  const onOpen = jest.fn();
  const onOpenTrip = jest.fn();
  const onTabChange = jest.fn();
  setup({ onNew, onOpen, onOpenTrip, onTabChange });

  fireEvent.press(screen.getByTestId(goalsTestIds.card("goal-1")));
  fireEvent.press(screen.getByTestId(goalsTestIds.tripCard("trip-1")));
  fireEvent.press(screen.getByTestId(goalsTestIds.newButton));
  fireEvent.press(screen.getByTestId(goalsTestIds.tab("archived")));

  expect(onOpen).toHaveBeenCalledWith("goal-1");
  expect(onOpenTrip).toHaveBeenCalledWith("trip-1");
  expect(onNew).toHaveBeenCalledTimes(1);
  expect(onTabChange).toHaveBeenCalledWith("archived");
});

it("SHOULD say what is left in the month AND that it is saved", () => {
  setup();
  expect(hasMatch(/financial\.goals\.saveThisMonth/)).toBe(true);

  setup({
    items: [
      {
        ...summary,
        current: { ...summary.current!, cameIn: 140000, left: 0 },
        state: "AHEAD",
      },
    ],
  });
  expect(hasMatch(/financial\.goals\.monthDoneAmounts/)).toBe(true);
});

it("SHOULD offer Archive on a done goal AND Change deadline on an overdue one", () => {
  const onArchive = jest.fn();
  const onChangeDeadline = jest.fn();
  setup({
    items: [{ ...summary, doneMonth: "2026-09", state: "DONE" }],
    onArchive,
  });

  fireEvent.press(screen.getByTestId(goalsTestIds.archive("goal-1")));
  expect(onArchive).toHaveBeenCalledWith("goal-1");

  setup({
    items: [{ ...summary, state: "OVERDUE" }],
    onChangeDeadline,
  });
  fireEvent.press(screen.getByTestId(goalsTestIds.changeDeadline("goal-1")));
  expect(onChangeDeadline).toHaveBeenCalledWith("goal-1");
  expect(hasMatch(/financial\.goals\.overdueLeft/)).toBe(true);
});

it("SHOULD show an archived goal as a short card with Reactivate AND hide the trip cards", () => {
  const onReactivate = jest.fn();
  setup({
    items: [{ ...summary, archived: true }],
    onReactivate,
    tab: "archived",
    totals: undefined,
  });

  fireEvent.press(screen.getByTestId(goalsTestIds.reactivate("goal-1")));

  expect(onReactivate).toHaveBeenCalledWith("goal-1");
  expect(screen.queryByTestId(goalsTestIds.tiles)).toBeNull();
  expect(screen.queryByTestId(goalsTestIds.tripCard("trip-1"))).toBeNull();
  expect(hasMatch(/financial\.goals\.archivedMeta/)).toBe(true);
});

it("SHOULD render the empty state of each tab", () => {
  const onNew = jest.fn();
  setup({ isEmpty: true, items: [], onNew, tripGoals: [] });

  expect(screen.getByTestId(goalsTestIds.empty)).toBeOnTheScreen();
  fireEvent.press(screen.getAllByText("financial.goals.new")[0]);
  expect(onNew).toHaveBeenCalled();

  setup({ isEmpty: true, items: [], tab: "archived", tripGoals: [] });
  expect(hasText("financial.goals.emptyArchived")).toBe(true);
});

it("SHOULD show a skeleton WHILE loading, an error with retry AND the refusal of a write", () => {
  const onRetry = jest.fn();
  setup({ isLoading: true, totals: undefined });
  expect(screen.getByTestId("goals-list-skeleton")).toBeOnTheScreen();

  setup({ errorMessage: "boom", items: [], onRetry, totals: undefined });
  fireEvent.press(screen.getByText("common.actions.tryAgain"));
  expect(onRetry).toHaveBeenCalledTimes(1);

  setup({ errorMessageKey: "financial.goals.errors.nameTaken" });
  expect(hasText("financial.goals.errors.nameTaken")).toBe(true);
});
