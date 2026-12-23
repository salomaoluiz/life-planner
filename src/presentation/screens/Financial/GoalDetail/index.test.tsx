import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, render } from "@tests";

import { detail } from "../Goals/mocks/goal.mocks";
import FinancialGoalDetail from "./";
import { useGoalDetailViewModel } from "./hooks";
import detailTestIds from "./testIds";

jest.mock("./hooks");

const response = {
  goal: {
    ...detail,
    overlaps: [
      {
        goalId: "goal-2",
        name: "Printer",
        sourceId: "account-2",
        sourceKind: "ACCOUNT" as const,
      },
    ],
  },
  months: [
    { cameIn: 140000, month: "2026-11", needed: 136000, skipped: false },
    { cameIn: 90000, month: "2026-10", needed: 133000, skipped: false },
  ],
  plan: [{ amount: 138500, month: "2026-12", savedAfter: 1388500 }],
};
const base: ReturnType<typeof useGoalDetailViewModel> = {
  accountNames: new Map([["account-1", "Checking"]]),
  canLaunch: true,
  detail: response,
  errorMessageKey: undefined,
  goal: response.goal,
  isDeleteOpen: false,
  isLoading: false,
  isNotFound: false,
  isPersonal: true,
  isRefreshing: false,
  languageTag: "pt-BR",
  onArchive: jest.fn(),
  onCloseDelete: jest.fn(),
  onConfirmDelete: jest.fn(),
  onDelete: jest.fn(),
  onEdit: jest.fn(),
  onFocusSources: jest.fn(),
  onLaunch: jest.fn(),
  onReactivate: jest.fn(),
  onRefresh: jest.fn(),
  onRetry: jest.fn(),
  onSkip: jest.fn(),
  onTab: jest.fn(),
  onUndo: jest.fn(),
  ownerName: "",
  tab: "history",
  today: "2026-12-03",
  upcomingLine: { line: null, onOpen: jest.fn() },
};

function setup(overrides: Partial<typeof base> = {}) {
  jest
    .mocked(useGoalDetailViewModel)
    .mockReturnValue({ ...base, ...overrides });

  return render(<FinancialGoalDetail />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the four tiles, the month item, the sources AND the month history", () => {
  setup();

  expect(screen.getByTestId(detailTestIds.tiles)).toBeOnTheScreen();
  expect(hasText("Emergency")).toBe(true);
  expect(screen.getByTestId(detailTestIds.itemLaunch)).toBeOnTheScreen();
  expect(
    screen.getByTestId(detailTestIds.source("account-2")),
  ).toBeOnTheScreen();
  expect(screen.getByTestId(detailTestIds.history)).toBeOnTheScreen();
  expect(screen.queryAllByText(/legendSaved/).length).toBeGreaterThan(0);
});

it("SHOULD launch the item, skip the month, edit, archive AND switch the tab", () => {
  const onArchive = jest.fn();
  const onEdit = jest.fn();
  const onLaunch = jest.fn();
  const onSkip = jest.fn();
  const onTab = jest.fn();
  setup({ onArchive, onEdit, onLaunch, onSkip, onTab });

  fireEvent.press(screen.getByTestId(detailTestIds.itemLaunch));
  fireEvent.press(screen.getByTestId(detailTestIds.itemSkip));
  fireEvent.press(screen.getByTestId(detailTestIds.action("edit")));
  fireEvent.press(screen.getByTestId(detailTestIds.action("archive")));
  fireEvent.press(screen.getByTestId(detailTestIds.tab("plan")));

  expect(onLaunch).toHaveBeenCalledTimes(1);
  expect(onSkip).toHaveBeenCalledTimes(1);
  expect(onEdit).toHaveBeenCalledTimes(1);
  expect(onArchive).toHaveBeenCalledTimes(1);
  expect(onTab).toHaveBeenCalledWith("plan");
});

it("SHOULD show the plan table WHEN the plan tab is selected", () => {
  setup({ tab: "plan" });

  expect(screen.getByTestId(detailTestIds.plan)).toBeOnTheScreen();
  expect(screen.queryByTestId(detailTestIds.history)).toBeNull();
});

it("SHOULD offer Undo WHEN the month was skipped", () => {
  const onUndo = jest.fn();
  setup({
    goal: {
      ...response.goal,
      current: {
        ...response.goal.current!,
        item: { id: "item-1", status: "DISCARDED" },
        skipped: true,
      },
    },
    onUndo,
  });

  fireEvent.press(screen.getByTestId(detailTestIds.itemUndo));

  expect(onUndo).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId(detailTestIds.itemLaunch)).toBeNull();
  expect(screen.queryAllByText(/financial\.goals\.skipped/).length).toBe(1);
});

it("SHOULD say the month is saved WHEN nothing is left AND say there is no item WHEN there is none", () => {
  setup({
    goal: {
      ...response.goal,
      current: {
        ...response.goal.current!,
        item: null,
        left: 0,
      },
    },
  });
  expect(screen.queryAllByText(/financial\.goals\.monthDone/).length).toBe(1);

  setup({ goal: { ...response.goal, current: null } });
  expect(hasText("financial.goals.detail.noItem")).toBe(true);
});

it("SHOULD show the overlap of a source with Set a cap", () => {
  const onFocusSources = jest.fn();
  setup({ onFocusSources });

  expect(
    screen.getByTestId(detailTestIds.overlap("account-2")),
  ).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId(detailTestIds.overlapCap("account-2")));

  expect(onFocusSources).toHaveBeenCalledTimes(1);
});

it("SHOULD offer Reactivate on an archived goal, the family owner name AND a refusal", () => {
  const onReactivate = jest.fn();
  setup({
    errorMessageKey: "financial.goals.errors.nameTaken",
    goal: { ...response.goal, archived: true },
    isPersonal: false,
    onReactivate,
    ownerName: "Family",
  });

  fireEvent.press(screen.getByTestId(detailTestIds.action("reactivate")));

  expect(onReactivate).toHaveBeenCalledTimes(1);
  expect(hasText("financial.goals.errors.nameTaken")).toBe(true);
});

it("SHOULD confirm the deletion", () => {
  const onConfirmDelete = jest.fn();
  const onDelete = jest.fn();
  setup({ isDeleteOpen: true, onConfirmDelete, onDelete });

  fireEvent.press(screen.getByTestId(detailTestIds.action("delete")));
  expect(onDelete).toHaveBeenCalledTimes(1);
  fireEvent.press(screen.getByTestId(`${detailTestIds.confirmDelete}-confirm`));
  expect(onConfirmDelete).toHaveBeenCalledTimes(1);
});

it("SHOULD show a skeleton WHILE loading AND the not found state", () => {
  const onRetry = jest.fn();
  setup({ goal: undefined, isLoading: true });
  expect(screen.getByTestId("goal-detail-skeleton")).toBeOnTheScreen();

  setup({ goal: undefined, isNotFound: true, onRetry });
  fireEvent.press(screen.getByText("common.actions.tryAgain"));
  expect(onRetry).toHaveBeenCalledTimes(1);
});
