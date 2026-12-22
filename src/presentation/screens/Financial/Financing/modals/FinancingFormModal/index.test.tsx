import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, render } from "@tests";

import FinancingFormModal from "./";
import { useFinancingFormViewModel } from "./hooks";
import { createInitialState } from "./models/financingForm";
import testIds from "./testIds";

jest.mock("./hooks");

const state = {
  ...createInitialState({ ownerId: "owner-1", startMonth: "2027-01" }),
  accountId: "account-1",
  categoryId: "category-1",
  fees: [{ amountCents: 500, key: "fee-1", name: "Admin" }],
  installmentsText: "25",
  name: "Car",
  principalCents: 4000000,
  rateText: "1,49",
  rateUnit: "MONTH" as const,
};
const preview = {
  equivalentRate: 19.4205,
  firstInstallment: 219600,
  installments: 25,
  interestTotal: 900000,
  lastInstallment: 161500,
  lastMonth: "2029-01",
  monthlyAmortization: 160000,
  monthlyRate: 1.49,
  rows: [
    {
      amortization: 1,
      balanceAfter: 3840000,
      fees: 0,
      installment: 219600,
      interest: 59600,
      month: "2027-01",
      number: 1,
    },
  ],
};
const base = {
  accountOptions: [{ label: "Checking", value: "account-1" }],
  categoryOptions: [{ label: "Financing", value: "category-1" }],
  errors: {},
  formErrorKey: undefined,
  hasFinancingCategory: true,
  isDirty: false,
  isEditing: false,
  isLoading: false,
  isNotFound: false,
  isSaving: false,
  languageTag: "pt-BR",
  maxFees: 10,
  onAddFee: jest.fn(),
  onClose: jest.fn(),
  onCreateCategory: jest.fn(),
  onFeeAmount: jest.fn(),
  onFeeName: jest.fn(),
  onRemoveFee: jest.fn(),
  onSave: jest.fn(),
  ownerChoices: [
    { label: "Personal", value: "owner-1" },
    { label: "Family", value: "family-1" },
  ],
  patch: jest.fn(),
  preview,
  previewLoading: false,
  rewrites: false,
  state,
  today: "2027-01-15",
} as unknown as ReturnType<typeof useFinancingFormViewModel>;

function setup(overrides: Record<string, unknown> = {}) {
  jest
    .mocked(useFinancingFormViewModel)
    .mockReturnValue({ ...base, ...overrides } as never);

  return render(<FinancingFormModal />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the fields AND the SAC preview", () => {
  setup();

  expect(screen.getByTestId(testIds.name)).toBeOnTheScreen();
  expect(screen.getByTestId(testIds.preview)).toBeOnTheScreen();
  expect(hasText("financial.financing.form.previewTitle")).toBe(true);
  expect(hasText("financial.financing.form.newTitle")).toBe(true);
});

it("SHOULD patch the state WHEN a field changes", () => {
  setup();

  fireEvent.changeText(screen.getByTestId(testIds.name), "House");
  fireEvent.changeText(screen.getByTestId(testIds.rate), "2,5");
  fireEvent.changeText(screen.getByTestId(testIds.day), "12");
  fireEvent.changeText(screen.getByTestId(testIds.installments), "30");
  fireEvent.changeText(screen.getByTestId(testIds.firstInstallment), "2027-02");

  expect(base.patch).toHaveBeenCalledWith({ name: "House" });
  expect(base.patch).toHaveBeenCalledWith({ rateText: "2,5" });
  expect(base.patch).toHaveBeenCalledWith({ paymentDayText: "12" });
  expect(base.patch).toHaveBeenCalledWith({ installmentsText: "30" });
  expect(base.patch).toHaveBeenCalledWith({ startMonth: "2027-02" });
});

it("SHOULD add, edit AND remove a fee", () => {
  setup();

  fireEvent.press(screen.getByTestId(testIds.addFee));
  fireEvent.changeText(screen.getByTestId(testIds.feeName(0)), "Insurance");
  fireEvent.press(screen.getByText("financial.financing.form.removeFee"));

  expect(base.onAddFee).toHaveBeenCalledTimes(1);
  expect(base.onFeeName).toHaveBeenCalledWith("fee-1", "Insurance");
  expect(base.onRemoveFee).toHaveBeenCalledWith("fee-1");
});

it("SHOULD hide the add fee button AT the limit", () => {
  setup({ maxFees: 1 });

  expect(screen.queryByTestId(testIds.addFee)).toBeNull();
});

it("SHOULD switch the term to the monthly amortization", () => {
  setup({ state: { ...state, termKind: "amortization" } });

  expect(screen.getByTestId(testIds.amortization)).toBeOnTheScreen();
  expect(screen.queryByTestId(testIds.installments)).toBeNull();
});

it("SHOULD save, offer the category AND show the warning AND the error", () => {
  setup({
    formErrorKey: "financial.financing.form.accountInvalid",
    hasFinancingCategory: false,
    isEditing: true,
    rewrites: true,
  });

  fireEvent.press(screen.getByTestId(testIds.save));
  fireEvent.press(screen.getByTestId(testIds.createCategory));

  expect(base.onSave).toHaveBeenCalledTimes(1);
  expect(base.onCreateCategory).toHaveBeenCalledTimes(1);
  expect(hasText("financial.financing.form.rewriteWarning")).toBe(true);
  expect(hasText("financial.financing.form.accountInvalid")).toBe(true);
  expect(hasText("financial.financing.form.editTitle")).toBe(true);
});

it("SHOULD render a skeleton WHILE loading, a preview skeleton AND the not found state", () => {
  setup({ isLoading: true, state: undefined });
  expect(screen.getByTestId("financing-form-skeleton")).toBeOnTheScreen();

  setup({ preview: undefined, previewLoading: true });
  expect(screen.getByTestId("financing-preview-skeleton")).toBeOnTheScreen();

  setup({ isNotFound: true, state: undefined });
  fireEvent.press(screen.getByText("common.actions.close"));
  expect(base.onClose).toHaveBeenCalled();
});
