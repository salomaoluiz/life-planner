import { fireEvent, render, screen } from "@tests";

import transactionsTestIds from "@screens/Financial/Transactions/testIds";

import LocalCurrencyBlock from "./";

function local(overrides = {}) {
  return {
    amountCents: 0,
    currency: "EUR" as const,
    hasRateError: false,
    isFilled: false,
    isLoadingRate: false,
    onAmountChange: jest.fn(),
    onRateChange: jest.fn(),
    rateDate: "2027-04-14",
    rateInvalid: false,
    rateText: "6,1234",
    visible: true,
    ...overrides,
  };
}

describe("LocalCurrencyBlock (spec 145 rule 9, 10)", () => {
  it("SHOULD draw nothing WHEN the block does not apply (no trip, national trip, foreign source)", () => {
    render(<LocalCurrencyBlock local={local({ visible: false })} />);

    expect(screen.queryByTestId(transactionsTestIds.localBlock)).toBeNull();
  });

  it("SHOULD show the currency, the prefilled rate and the note that it was fetched", () => {
    render(<LocalCurrencyBlock local={local()} />);

    expect(screen.getByText("EUR")).toBeOnTheScreen();
    expect(screen.getByDisplayValue("6,1234")).toBeOnTheScreen();
    expect(
      screen.getByText(/financial\.localCurrency\.rateHint/),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId(transactionsTestIds.localEstimated)).toBeNull();
  });

  it("SHOULD pass the typed rate on AND show the estimated badge once the amount is filled", () => {
    const value = local({ amountCents: 3850, isFilled: true });

    render(<LocalCurrencyBlock local={value} />);

    fireEvent.changeText(
      screen.getByTestId(transactionsTestIds.localRate),
      "6,2",
    );

    expect(value.onRateChange).toHaveBeenCalledWith("6,2");
    expect(
      screen.getByTestId(transactionsTestIds.localEstimated),
    ).toBeOnTheScreen();
  });

  it("SHOULD ask to type the rate WHEN no source answered or the rate is invalid", () => {
    render(
      <LocalCurrencyBlock
        local={local({ hasRateError: true, rateText: "" })}
      />,
    );

    expect(
      screen.getAllByText("financial.localCurrency.rateError").length,
    ).toBeGreaterThan(0);
  });
});
