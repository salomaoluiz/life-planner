import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, render } from "@tests";

import { detail } from "../../mocks/financing.mocks";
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
  installmentsText: "25",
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
  onInstallments: jest.fn(),
  onMode: jest.fn(),
  onSubmit: jest.fn(),
  onTab: jest.fn(),
  simulation: {
    balance: 2900000,
    installments: 23,
    interestSaved: 45000,
    lastMonth: "2028-12",
    nextInstallment: 190000,
  },
  tab: "amortize",
  termError: false,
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
