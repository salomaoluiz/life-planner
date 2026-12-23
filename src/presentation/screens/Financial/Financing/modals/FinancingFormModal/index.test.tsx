import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, hasTextContaining, render } from "@tests";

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
  amortizationFirst: 160000,
  amortizationNextToLast: 160000,
  belowMinimum: false,
  equivalentRate: 19.4205,
  firstInstallment: 219600,
  installmentAmount: null,
  installments: 25,
  interestTotal: 900000,
  lastInstallment: 161500,
  lastMonth: "2029-01",
  minimumInstallment: null,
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
  sacComparison: null,
  termKind: "SAC",
};
const fixedPreview = {
  ...preview,
  amortizationFirst: 142130,
  amortizationNextToLast: 288297,
  installmentAmount: 300000,
  installments: 87,
  interestTotal: 7267592,
  lastInstallment: 77102,
  lastMonth: "2034-03",
  minimumInstallment: 157871,
  sacComparison: { firstInstallment: 363042, interestTotal: 6000000 },
  termKind: "FIXED_INSTALLMENT",
};
const base = {
  accountOptions: [{ label: "Checking", value: "account-1" }],
  categoryNodes: [
    { color: "#336699", icon: "home", id: "category-1", name: "Financing" },
  ],
  categorySearch: undefined,
  errors: {},
  formErrorKey: undefined,
  isBelowMinimum: false,
  isDirty: false,
  isEditing: false,
  isLoading: false,
  isNotFound: false,
  isSaving: false,
  languageTag: "pt-BR",
  maxFees: 10,
  mostUsedCategoryIds: ["category-1"],
  onAddFee: jest.fn(),
  onClose: jest.fn(),
  onCreateCategory: jest.fn(),
  onFeeAmount: jest.fn(),
  onFeeName: jest.fn(),
  onRemoveFee: jest.fn(),
  onSave: jest.fn(),
  onTermKind: jest.fn(),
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

it("SHOULD save AND show the warning AND the error", () => {
  setup({
    formErrorKey: "financial.financing.form.accountInvalid",
    isEditing: true,
    rewrites: true,
  });

  fireEvent.press(screen.getByTestId(testIds.save));

  expect(base.onSave).toHaveBeenCalledTimes(1);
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

describe("spec 171", () => {
  const fixedState = {
    ...state,
    installmentAmountCents: 300000,
    mode: "REDUCE_TERM" as const,
    termKind: "amount" as const,
  };

  it("SHOULD offer the three term options AND pick one", () => {
    setup();

    expect(screen.getByTestId(testIds.term("installments"))).toBeOnTheScreen();
    expect(screen.getByTestId(testIds.term("amortization"))).toBeOnTheScreen();

    // Pressing the selected option again does nothing.
    fireEvent.press(screen.getByTestId(testIds.term("amount")));
    expect(base.onTermKind).toHaveBeenCalledWith("amount");
    fireEvent.press(screen.getByTestId(testIds.term("amortization")));
    expect(base.onTermKind).toHaveBeenCalledWith("amortization");

    setup({ state: { ...state, termKind: "amount" } });
    fireEvent.press(screen.getByTestId(testIds.term("installments")));
    expect(base.onTermKind).toHaveBeenCalledWith("installments");
  });

  it("SHOULD show the installment amount field, its hint AND the fixed preview with the SAC comparison", () => {
    setup({ preview: fixedPreview, state: fixedState });

    expect(screen.getByTestId(testIds.installmentAmount)).toBeOnTheScreen();
    expect(screen.queryByTestId(testIds.installments)).toBeNull();
    expect(hasText("financial.financing.form.previewFixed")).toBe(true);
    expect(hasTextContaining("financial.financing.term.amountHint")).toBe(true);
    // The tests run on a compact width: the preview opens behind its toggle.
    expect(screen.queryByTestId(testIds.sacComparison)).toBeNull();
    fireEvent.press(screen.getByTestId(testIds.previewToggle));
    expect(screen.getByTestId(testIds.sacComparison)).toBeOnTheScreen();
    expect(hasText("financial.financing.form.previewNoteFixed")).toBe(true);
  });

  it("SHOULD patch the amount typed AND the reduce options use the fixed labels", () => {
    setup({ preview: fixedPreview, state: fixedState });

    fireEvent.changeText(
      screen.getByTestId(testIds.installmentAmount),
      "350000",
    );

    expect(base.patch).toHaveBeenCalledWith({ installmentAmountCents: 350000 });
    expect(hasText("financial.financing.mode.reduceTermKeep")).toBe(true);
    expect(hasText("financial.financing.mode.reduceInstallmentNew")).toBe(true);
  });

  it("SHOULD turn the field red WHEN the amount is below the minimum AND hide the numbers", () => {
    setup({
      isBelowMinimum: true,
      preview: {
        ...fixedPreview,
        belowMinimum: true,
        minimumInstallment: 157871,
        rows: [],
      },
      state: { ...fixedState, installmentAmountCents: 157870 },
    });

    expect(hasTextContaining("financial.financing.term.minimum")).toBe(true);
    fireEvent.press(screen.getByTestId(testIds.previewToggle));
    expect(screen.getByTestId(testIds.previewBelow)).toBeOnTheScreen();
    expect(screen.queryByTestId(testIds.sacComparison)).toBeNull();
  });

  it("SHOULD use the standard category field with the most used chips AND create from it", () => {
    setup();

    expect(
      screen.getByTestId(`${testIds.category}-shell-label`),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(`${testIds.category}-category-1`),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(`${testIds.category}-__more__`));
    fireEvent.press(screen.getByTestId(`${testIds.category}-picker-create`));
    expect(base.onCreateCategory).toHaveBeenCalledWith("");
  });

  it("SHOULD open the picker with the search prefilled WHEN there is no Financiamento category", () => {
    setup({ categorySearch: "Financiamento" });

    fireEvent.press(screen.getByTestId(`${testIds.category}-__more__`));
    expect(
      screen.getByTestId(`${testIds.category}-picker-search`).props.value,
    ).toBe("Financiamento");
  });
});
