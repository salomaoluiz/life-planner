import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, hasTextContaining, render } from "@tests";

import { detail, fixedDetail, row } from "../Financing/mocks/financing.mocks";
import FinancialFinancingDetail from "./";
import { useFinancingDetailViewModel } from "./hooks";
import detailTestIds from "./testIds";

jest.mock("./hooks", () => ({
  ...jest.requireActual("./hooks/useFinancingDetailViewModel"),
  SIMULATE_CHIPS: [500000, 1000000, 2000000],
  useFinancingDetailViewModel: jest.fn(),
}));

const base = {
  accountName: "Checking",
  categoryName: "Financing",
  detail: undefined,
  errorMessageKey: undefined,
  financing: detail,
  history: [
    {
      amortization: 160000,
      amount: 219600,
      date: "2027-01-05",
      extra: 0,
      id: "t1",
      interest: 59600,
      transactionId: "t1",
      type: "INSTALLMENT",
    },
    {
      amount: 5000,
      date: "2027-01-06",
      id: "e1",
      mode: "REDUCE_TERM",
      type: "EXTRA_PAYMENT",
    },
    {
      amount: 3850000,
      date: "2027-01-07",
      difference: -1240,
      id: "e2",
      type: "BALANCE_ADJUSTMENT",
    },
    { date: "2027-01-08", id: "e3", installments: 10, type: "TERM_CHANGE" },
  ],
  isDeleteOpen: false,
  isDone: false,
  isLoading: false,
  isLoadingMore: false,
  isNotFound: false,
  isRefreshing: false,
  languageTag: "pt-BR",
  mode: "REDUCE_INSTALLMENT",
  nextCursor: "30",
  onAmortizeThis: jest.fn(),
  onArchive: jest.fn(),
  onCloseDelete: jest.fn(),
  onConfirmDelete: jest.fn(),
  onDelete: jest.fn(),
  onEdit: jest.fn(),
  onLoadMore: jest.fn(),
  onOpenAction: jest.fn(),
  onRefresh: jest.fn(),
  onRetry: jest.fn(),
  onSimAmount: jest.fn(),
  onSimMode: jest.fn(),
  onToggleSchedule: jest.fn(),
  onUnarchive: jest.fn(),
  onUndo: jest.fn(),
  onUnlink: jest.fn(),
  schedule: [row, { ...row, month: "2027-02", number: 2 }],
  scheduleRows: [row],
  showAll: false,
  simAmount: 1000000,
  simulation: {
    balance: 3000000,
    installmentAmount: null,
    installments: 23,
    interestSaved: 45000,
    lastMonth: "2028-12",
    nextInstallment: 190000,
  },
  today: "2027-01-15",
  upcomingLine: { line: null, onOpen: jest.fn() },
} as unknown as ReturnType<typeof useFinancingDetailViewModel>;

function setup(overrides: Record<string, unknown> = {}) {
  jest
    .mocked(useFinancingDetailViewModel)
    .mockReturnValue({ ...base, ...overrides } as never);

  return render(<FinancialFinancingDetail />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the tiles, the schedule AND the payments made", () => {
  setup();

  expect(screen.getByTestId(detailTestIds.tiles)).toBeOnTheScreen();
  expect(screen.getByTestId(detailTestIds.schedule)).toBeOnTheScreen();
  expect(screen.getByTestId(detailTestIds.history)).toBeOnTheScreen();
  expect(hasText("Car")).toBe(true);
  expect(hasText('financial.financing.detail.termRow {"count":10}')).toBe(true);
  expect(hasText("financial.financing.detail.adjustRow")).toBe(true);
  expect(hasText("financial.financing.detail.extraRow")).toBe(true);
});

it("SHOULD run every header action", () => {
  setup();

  fireEvent.press(screen.getByTestId(detailTestIds.action("amortize")));
  fireEvent.press(screen.getByTestId(detailTestIds.action("adjust")));
  fireEvent.press(screen.getByTestId(detailTestIds.action("term")));
  fireEvent.press(screen.getByTestId(detailTestIds.action("edit")));
  fireEvent.press(screen.getByText("financial.financing.action.archive"));
  fireEvent.press(screen.getByTestId(detailTestIds.more));

  expect(base.onOpenAction).toHaveBeenNthCalledWith(1, "amortize");
  expect(base.onOpenAction).toHaveBeenNthCalledWith(2, "adjust");
  expect(base.onOpenAction).toHaveBeenNthCalledWith(3, "term");
  expect(base.onEdit).toHaveBeenCalledTimes(1);
  expect(base.onArchive).toHaveBeenCalledTimes(1);
  expect(base.onDelete).toHaveBeenCalledTimes(1);
});

it("SHOULD drive the simulator, the schedule toggle, the undo AND the pagination", () => {
  setup();

  fireEvent.press(screen.getByTestId(detailTestIds.simulateChip(5000)));
  fireEvent.press(screen.getByTestId(detailTestIds.simulateMode("term")));
  fireEvent.press(
    screen.getByText("financial.financing.simulate.amortizeThis"),
  );
  fireEvent.press(screen.getByTestId(detailTestIds.scheduleToggle));
  fireEvent.press(screen.getByTestId(detailTestIds.undo("e2")));
  fireEvent.press(screen.getByTestId(detailTestIds.historyMore));
  fireEvent.press(screen.getByTestId(detailTestIds.unlink("t1")));

  expect(base.onSimAmount).toHaveBeenCalledWith(500000);
  expect(base.onSimMode).toHaveBeenCalledWith("REDUCE_TERM");
  expect(base.onAmortizeThis).toHaveBeenCalledTimes(1);
  expect(base.onToggleSchedule).toHaveBeenCalledTimes(1);
  expect(base.onUndo).toHaveBeenCalledWith("e2");
  expect(base.onLoadMore).toHaveBeenCalledTimes(1);
  expect(base.onUnlink).toHaveBeenCalledWith("t1");
});

it("SHOULD hide the actions and the simulator of a finished financing AND show the overpayment", () => {
  setup({
    financing: { ...detail, next: null, overpaid: 1234, status: "PAID_OFF" },
    isDone: true,
    nextCursor: null,
  });

  expect(screen.queryByTestId(detailTestIds.action("amortize"))).toBeNull();
  expect(screen.queryByText("financial.financing.simulate.title")).toBeNull();
  expect(
    hasText('financial.financing.detail.overpaid {"amount":"R$ 12,34"}'),
  ).toBe(true);
});

it("SHOULD offer to reactivate an archived financing AND show an empty history", () => {
  setup({
    financing: { ...detail, status: "ARCHIVED" },
    history: [],
    nextCursor: null,
  });

  fireEvent.press(screen.getByText("financial.financing.action.unarchive"));

  expect(base.onUnarchive).toHaveBeenCalledTimes(1);
  expect(hasText("financial.financing.detail.paymentsEmpty")).toBe(true);
});

it("SHOULD confirm the delete AND show a form error", () => {
  setup({ errorMessageKey: "common.errors.generic", isDeleteOpen: true });

  fireEvent.press(
    screen.getAllByText("financial.financing.action.delete").slice(-1)[0],
  );

  expect(hasText("common.errors.generic")).toBe(true);
  expect(screen.getByTestId(detailTestIds.confirmDelete)).toBeOnTheScreen();
});

it("SHOULD render the loading AND the not found states", () => {
  setup({ financing: undefined, isLoading: true });
  expect(screen.getByTestId("financing-detail-skeleton")).toBeOnTheScreen();

  setup({ financing: undefined, isNotFound: true });
  fireEvent.press(screen.getByText("common.actions.tryAgain"));
  expect(base.onRetry).toHaveBeenCalledTimes(1);
});

describe("spec 171", () => {
  const fixed = {
    financing: fixedDetail,
    history: [
      {
        date: "2027-01-20",
        id: "p1",
        installmentAmount: 300000,
        previous: { installments: 119, termKind: "SAC" },
        type: "PAYMENT_CHANGE",
      },
      {
        date: "2027-01-21",
        id: "p2",
        installments: 60,
        previous: { installmentAmount: 300000, termKind: "FIXED_INSTALLMENT" },
        type: "TERM_CHANGE",
      },
      {
        date: "2027-01-22",
        id: "p3",
        installmentAmount: 350000,
        previous: { installmentAmount: 300000, termKind: "FIXED_INSTALLMENT" },
        type: "PAYMENT_CHANGE",
      },
    ],
    schedule: [row, { ...row, installment: 77102, month: "2034-03" }],
  };

  it("SHOULD show the fixed installment tiles, subtitle AND note", () => {
    setup(fixed);

    expect(
      hasText('financial.financing.detail.fixedTile {"month":"janeiro"}'),
    ).toBe(true);
    expect(hasTextContaining("financial.financing.detail.subtitleFixed")).toBe(
      true,
    );
    expect(hasTextContaining("financial.financing.detail.lastInFixed")).toBe(
      true,
    );
    expect(hasText("financial.financing.detail.scheduleNoteFixed")).toBe(true);
    expect(hasText("financial.financing.mode.reduceTermKeep")).toBe(true);
  });

  it("SHOULD list the installment change WITH what it replaced AND undo it", () => {
    setup(fixed);

    expect(hasTextContaining("financial.financing.history.paymentChange")).toBe(
      true,
    );
    expect(hasTextContaining("financial.financing.history.before")).toBe(true);
    expect(hasText('financial.financing.history.backToSac {"count":60}')).toBe(
      true,
    );
    fireEvent.press(screen.getByTestId(detailTestIds.undo("p3")));
    expect(base.onUndo).toHaveBeenCalledWith("p3");
  });

  it("SHOULD show the new fixed value of a reduce installment simulation", () => {
    setup({
      ...fixed,
      mode: "REDUCE_INSTALLMENT",
      simulation: {
        balance: 1,
        installmentAmount: 281871,
        installments: 87,
        interestSaved: 1,
        lastMonth: "2034-03",
        nextInstallment: 281871,
      },
    });

    expect(hasTextContaining("2.818,71")).toBe(true);
  });

  it("SHOULD show the below minimum banner only WHEN the fixed installment does not cover the interest", () => {
    setup({
      financing: {
        ...fixedDetail,
        belowMinimum: true,
        minimumInstallment: 400000,
      },
    });
    expect(screen.getByTestId(detailTestIds.belowMinimum)).toBeOnTheScreen();

    setup(fixed);
    expect(screen.queryByTestId(detailTestIds.belowMinimum)).toBeNull();
  });
});
