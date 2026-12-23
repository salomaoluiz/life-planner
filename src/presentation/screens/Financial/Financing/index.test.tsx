import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, hasTextContaining, render } from "@tests";

import FinancialFinancing from "./";
import { useFinancingListViewModel } from "./hooks";
import { fixedSummary, summary } from "./mocks/financing.mocks";
import financingTestIds from "./testIds";

jest.mock("./hooks");

const base: ReturnType<typeof useFinancingListViewModel> = {
  accountNames: new Map([["account-1", "Checking"]]),
  errorMessage: undefined,
  isEmpty: false,
  isLoading: false,
  isRefreshing: false,
  items: [summary],
  languageTag: "pt-BR",
  onNew: jest.fn(),
  onOpen: jest.fn(),
  onRefresh: jest.fn(),
  onRetry: jest.fn(),
  onTabChange: jest.fn(),
  tab: "active",
  today: "2027-01-15",
  totals: {
    balance: 3840000,
    interestPaidYear: 59600,
    nextInstallments: 219600,
  },
};

function setup(overrides: Partial<typeof base> = {}) {
  jest
    .mocked(useFinancingListViewModel)
    .mockReturnValue({ ...base, ...overrides });

  return render(<FinancialFinancing />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the tiles AND one card with its numbers", () => {
  setup();

  expect(screen.getByTestId(financingTestIds.tiles)).toBeOnTheScreen();
  expect(
    screen.getByTestId(financingTestIds.card("financing-1")),
  ).toBeOnTheScreen();
  expect(hasText("Car")).toBe(true);
  expect(hasText("financial.financing.tiles.totalBalance")).toBe(true);
  expect(
    hasText('financial.financing.status.toRecord {"month":"janeiro"}'),
  ).toBe(true);
});

it("SHOULD open a card, the new financing AND switch the tab", () => {
  const onOpen = jest.fn();
  const onNew = jest.fn();
  const onTabChange = jest.fn();
  setup({ onNew, onOpen, onTabChange });

  fireEvent.press(screen.getByTestId(financingTestIds.card("financing-1")));
  fireEvent.press(screen.getByTestId(financingTestIds.newButton));
  fireEvent.press(screen.getByTestId(financingTestIds.tab("paid")));

  expect(onOpen).toHaveBeenCalledWith("financing-1");
  expect(onNew).toHaveBeenCalledTimes(1);
  expect(onTabChange).toHaveBeenCalledWith("paid");
});

it("SHOULD render the empty state of each tab", () => {
  const onNew = jest.fn();
  setup({ isEmpty: true, items: [], onNew });

  expect(screen.getByTestId(financingTestIds.empty)).toBeOnTheScreen();
  fireEvent.press(screen.getByText("financial.financing.empty.action"));
  expect(onNew).toHaveBeenCalledTimes(1);
});

it("SHOULD render the paid tab empty WITHOUT a create action", () => {
  setup({ isEmpty: true, items: [], tab: "paid" });

  expect(hasText("financial.financing.emptyPaid.title")).toBe(true);
  expect(screen.queryByText("financial.financing.empty.action")).toBeNull();
});

it("SHOULD show a skeleton WHILE loading AND an error with retry", () => {
  const onRetry = jest.fn();
  setup({ isLoading: true, totals: undefined });
  expect(screen.getByTestId("financing-list-skeleton")).toBeOnTheScreen();

  setup({ errorMessage: "boom", items: [], onRetry, totals: undefined });
  fireEvent.press(screen.getByText("common.actions.tryAgain"));
  expect(onRetry).toHaveBeenCalledTimes(1);
});

it("SHOULD draw a paid off card WITHOUT balance and installment", () => {
  setup({
    items: [
      {
        ...summary,
        current: null,
        paidOffMonth: "2026-08",
        status: "PAID_OFF",
      },
    ],
    tab: "paid",
    totals: undefined,
  });

  expect(hasText('financial.financing.paidOff {"month":"ago. de 2026"}')).toBe(
    true,
  );
  expect(screen.queryByText("financial.financing.balance")).toBeNull();
});

it("SHOULD describe a yearly rate with its monthly equivalent", () => {
  setup({
    items: [
      { ...summary, monthlyRate: 0.8355, rateUnit: "YEAR", rateValue: 10.5 },
    ],
  });

  expect(
    hasText(
      'financial.financing.rate.summaryYear {"monthly":"0,8355","rate":"10,5"}',
    ),
  ).toBe(true);
});

it("SHOULD render a card WITHOUT the account name AND without a current month", () => {
  setup({
    accountNames: new Map(),
    items: [{ ...summary, color: null, current: null, lastMonth: null }],
  });

  expect(
    screen.getByTestId(financingTestIds.card("financing-1")),
  ).toBeOnTheScreen();
  expect(
    hasText(
      'financial.financing.card.meta {"account":"","day":5,"mode":"financial.financing.mode.reduceInstallment"}',
    ),
  ).toBe(true);
});

it("SHOULD show the overdue AND recorded pills", () => {
  setup({
    items: [{ ...summary, current: { ...summary.current!, state: "OVERDUE" } }],
  });
  expect(
    hasText('financial.financing.status.overdue {"month":"janeiro"}'),
  ).toBe(true);

  setup({
    items: [
      { ...summary, current: { ...summary.current!, state: "RECORDED" } },
    ],
  });
  expect(
    hasText('financial.financing.status.recorded {"month":"janeiro"}'),
  ).toBe(true);
});

it("SHOULD describe a paid off card WITHOUT a payoff month", () => {
  setup({
    items: [
      { ...summary, current: null, paidOffMonth: null, status: "ARCHIVED" },
    ],
    tab: "paid",
    totals: undefined,
  });

  expect(hasText('financial.financing.paidOff {"month":""}')).toBe(true);
});

it("SHOULD show the fixed installment card WITH its own labels AND the rising amortization (spec 171)", () => {
  setup({ items: [fixedSummary] });

  expect(hasText("financial.financing.card.fixed")).toBe(true);
  expect(
    hasText(
      'financial.financing.card.meta {"account":"Checking","day":5,"mode":"financial.financing.card.fixedMeta"}',
    ),
  ).toBe(true);
  expect(
    screen.getByTestId(financingTestIds.cardAmortization("financing-1")),
  ).toBeOnTheScreen();
  expect(hasTextContaining("financial.financing.card.amortizationRising")).toBe(
    true,
  );
  expect(hasText('financial.financing.card.next {"month":"janeiro"}')).toBe(
    false,
  );
});
