import { fireEvent, render, screen } from "@tests";

import { useBreakpoint } from "@presentation/theme";

import { ConfirmAmountModal } from "./";
import { useConfirmAmountViewModel } from "./hooks";
import confirmAmountTestIds from "./testIds";

jest.mock("./hooks");

function setup(overrides = {}) {
  jest.mocked(useBreakpoint).mockReturnValue("compact");
  const vm = {
    amountCents: 24810,
    amountError: undefined,
    date: "2027-04-14",
    description: "Jantar em Alfama",
    difference: { cents: 1235, percent: 5.2 },
    effectiveRate: "6.4442",
    estimatedCents: 23575,
    formErrorKey: undefined,
    isSaving: false,
    onAmountChange: jest.fn(),
    onClose: jest.fn(),
    onConfirm: jest.fn(),
    originalAmount: 3850,
    originalCurrency: "EUR",
    rate: "6,1234",
    sourceName: "Cartão Família",
    ...overrides,
  };

  jest.mocked(useConfirmAmountViewModel).mockReturnValue(vm as never);
  render(<ConfirmAmountModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("ConfirmAmountModal (spec 145 rule 18)", () => {
  it("SHOULD show how it was entered, the amount input AND the difference with the effective rate", () => {
    setup();

    expect(screen.getByText("financial.confirmAmount.title")).toBeOnTheScreen();
    [
      confirmAmountTestIds.entered,
      confirmAmountTestIds.amount,
      confirmAmountTestIds.difference,
      confirmAmountTestIds.effectiveRate,
    ].forEach((id) => expect(screen.getByTestId(id)).toBeOnTheScreen());
    expect(screen.getByText("6,1234")).toBeOnTheScreen();
  });

  it("SHOULD hide the difference WHEN the real amount equals the estimate", () => {
    setup({ difference: { cents: 0, percent: 0 } });

    expect(screen.queryByTestId(confirmAmountTestIds.difference)).toBeNull();
  });

  it("SHOULD confirm on the primary button AND show the form error", () => {
    const vm = setup({ formErrorKey: "financial.errors.invoicePaid" });

    fireEvent.press(screen.getByTestId(confirmAmountTestIds.confirm));

    expect(vm.onConfirm).toHaveBeenCalledTimes(1);
    expect(
      screen.getByTestId(confirmAmountTestIds.formError),
    ).toBeOnTheScreen();
  });
});
