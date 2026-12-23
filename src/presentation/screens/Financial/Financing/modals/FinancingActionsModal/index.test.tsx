import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, hasTextContaining, render } from "@tests";

import { detail, fixedDetail } from "../../mocks/financing.mocks";
import FinancingActionsModal from "./";
import { useFinancingActionsViewModel } from "./hooks";
import testIds from "./testIds";

jest.mock("./hooks");

const base = {
  accountId: "account-1",
  accountOptions: [{ label: "Checking", value: "account-1" }],
  amountCents: 1000000,
  balance: 3840000,
  date: "2027-01-10",
  dateError: undefined,
  effects: [],
  errorKey: undefined,
  financing: detail,
  installmentAmountCents: 0,
  installmentsText: "25",
  interestDelta: undefined,
  isFixed: false,
  isLoading: false,
  isPaidOff: false,
  isSaving: false,
  languageTag: "pt-BR",
  mode: "REDUCE_INSTALLMENT",
  onAccount: jest.fn(),
  onAmount: jest.fn(),
  onBalance: jest.fn(),
  onClose: jest.fn(),
  onDate: jest.fn(),
  onInstallmentAmount: jest.fn(),
  onInstallments: jest.fn(),
  onMode: jest.fn(),
  onSubmit: jest.fn(),
  onTab: jest.fn(),
  onTermAmortization: jest.fn(),
  onTermOption: jest.fn(),
  simulation: {
    balance: 2900000,
    installmentAmount: null,
    installments: 23,
    interestSaved: 45000,
    lastMonth: "2028-12",
    nextInstallment: 190000,
  },
  tab: "amortize",
  termAmortizationCents: 0,
  termError: false,
  termMinimumError: false,
  termOption: "installments",
  today: "2027-01-15",
} as unknown as ReturnType<typeof useFinancingActionsViewModel>;

function setup(overrides: Record<string, unknown> = {}) {
  jest
    .mocked(useFinancingActionsViewModel)
    .mockReturnValue({ ...base, ...overrides } as never);

  return render(<FinancingActionsModal />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the amortization form WITH the effect of the simulation", () => {
  setup();

  expect(screen.getByTestId(testIds.amount)).toBeOnTheScreen();
  expect(hasText("financial.financing.actions.after")).toBe(true);
  expect(
    hasText('financial.financing.actions.afterSaving {"amount":"R$ 450,00"}'),
  ).toBe(true);
});

it("SHOULD switch tabs AND submit", () => {
  setup();

  fireEvent.press(screen.getByTestId(testIds.tab("adjust")));
  fireEvent.press(screen.getByTestId(testIds.submit));

  expect(base.onTab).toHaveBeenCalledWith("adjust");
  expect(base.onSubmit).toHaveBeenCalledTimes(1);
});

it("SHOULD show the balance adjustment fields WITH its effect", () => {
  setup({
    effects: [{ key: "afterBalance", now: 3850000, was: 3840000 }],
    simulation: undefined,
    tab: "adjust",
  });

  expect(screen.getByTestId(testIds.balance)).toBeOnTheScreen();
  expect(hasText("financial.financing.actions.afterBalance")).toBe(true);
  expect(hasText("financial.financing.actions.submitAdjust")).toBe(true);
});

it("SHOULD show the installments field AND the effects of the new term", () => {
  setup({
    effects: [
      { key: "afterLast", month: "2036-11", was: "2029-01" },
      { key: "afterInstallment", now: undefined, was: 219600 },
    ],
    simulation: undefined,
    tab: "term",
    termError: true,
  });

  fireEvent.changeText(screen.getByTestId(testIds.installments), "110");

  expect(base.onInstallments).toHaveBeenCalledWith("110");
  expect(hasText("financial.financing.form.errorTerm")).toBe(true);
  expect(hasText("financial.financing.actions.submitTerm")).toBe(true);
});

it("SHOULD explain a paid off financing AND render the loading state AND a server error", () => {
  setup({ isPaidOff: true });
  fireEvent.press(screen.getByText("common.actions.close"));
  expect(base.onClose).toHaveBeenCalled();

  setup({ financing: undefined, isLoading: true });
  expect(screen.getByTestId("financing-actions-skeleton")).toBeOnTheScreen();

  setup({ errorKey: "financial.financing.errors.paidOff" });
  expect(hasText("financial.financing.errors.paidOff")).toBe(true);
});

describe("spec 171", () => {
  const fixed = {
    financing: fixedDetail,
    installmentAmountCents: 300000,
    isFixed: true,
    mode: "REDUCE_TERM",
    termOption: "amount",
  };

  it("SHOULD show the fixed installment header AND the reduce labels of the fixed kind", () => {
    setup(fixed);

    expect(screen.getByTestId(testIds.fixedHeader)).toBeOnTheScreen();
    expect(hasText("financial.financing.mode.reduceTermKeep")).toBe(true);
    expect(hasText("financial.financing.mode.reduceInstallmentNew")).toBe(true);
  });

  it("SHOULD show the new fixed installment WHEN reducing the installment", () => {
    setup({
      ...fixed,
      mode: "REDUCE_INSTALLMENT",
      simulation: {
        balance: 2900000,
        installmentAmount: 281871,
        installments: 87,
        interestSaved: 45000,
        lastMonth: "2034-03",
        nextInstallment: 281871,
      },
    });

    expect(hasText("financial.financing.actions.afterFixed")).toBe(true);
  });

  it("SHOULD define the change by the three options AND edit the amount", () => {
    setup({ ...fixed, tab: "term" });

    expect(hasText("financial.financing.actions.changeInstallment")).toBe(true);
    fireEvent.press(screen.getByTestId(testIds.termKind("installments")));
    fireEvent.press(screen.getByTestId(testIds.termKind("amortization")));
    fireEvent.press(screen.getByTestId(testIds.termKind("amount")));
    fireEvent.changeText(
      screen.getByTestId(testIds.installmentAmount),
      "350000",
    );

    expect(base.onTermOption).toHaveBeenCalledWith("installments");
    expect(base.onTermOption).toHaveBeenCalledWith("amortization");
    expect(base.onTermOption).toHaveBeenCalledWith("amount");
    expect(base.onInstallmentAmount).toHaveBeenCalledWith(350000);
  });

  it("SHOULD edit the monthly amortization WHEN defined by it", () => {
    setup({ tab: "term", termOption: "amortization" });

    fireEvent.changeText(
      screen.getByTestId(testIds.termAmortization),
      "250000",
    );
    expect(base.onTermAmortization).toHaveBeenCalledWith(250000);
  });

  it("SHOULD show the saving OR the extra interest of the change AND the minimum error", () => {
    setup({
      ...fixed,
      effects: [
        {
          count: 87,
          key: "afterRemaining",
          month: "2034-03",
          was: "2036-11",
        },
      ],
      interestDelta: 50000,
      tab: "term",
    });
    expect(hasTextContaining("financial.financing.actions.afterSaving")).toBe(
      true,
    );

    setup({ ...fixed, interestDelta: -50000, tab: "term" });
    expect(hasTextContaining("financial.financing.actions.afterCost")).toBe(
      true,
    );

    setup({
      ...fixed,
      tab: "term",
      termMinimumError: true,
      termMinimumInstallment: 157871,
    });
    expect(hasTextContaining("financial.financing.term.minimum")).toBe(true);
  });
});
