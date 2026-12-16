import { fireEvent, render, screen } from "@tests";

import {
  currencyViewFixture,
  tripFixture,
} from "@screens/Travel/mocks/fixtures";
import travelTestIds from "@screens/Travel/testIds";

import { CurrencySectionVM, useCurrencySectionViewModel } from "../../hooks";
import CurrencySection from "./";

jest.mock("../../hooks");

const ids = travelTestIds.currency;

function setup(overrides: Partial<CurrencySectionVM> = {}) {
  const vm = vmOf(overrides);

  jest.mocked(useCurrencySectionViewModel).mockReturnValue(vm);
  render(<CurrencySection canWrite trip={tripFixture({ currency: "USD" })} />);

  return vm;
}

function vmOf(overrides: Partial<CurrencySectionVM> = {}): CurrencySectionVM {
  return {
    average: "5.620000",
    boughtPercent: 33,
    canEdit: true,
    currency: "USD",
    errorKey: undefined,
    hidden: false,
    isEmpty: false,
    isLoading: false,
    keepLeftover: false,
    languageTag: "en-US",
    onAlert: jest.fn(),
    onBuy: jest.fn(),
    onCount: jest.fn(),
    onCreateWallet: jest.fn(),
    onExchangeBack: jest.fn(),
    onKeepLeftover: jest.fn(),
    onMarkWallet: jest.fn(),
    onPlan: jest.fn(),
    onRetry: jest.fn(),
    onUnmark: jest.fn(),
    showLeftover: false,
    versusToday: { below: true, percent: 1.6 },
    view: currencyViewFixture(),
    ...overrides,
  };
}

describe("CurrencySection (spec 162)", () => {
  it("SHOULD show the plan, the average against today, the wallets and the purchases", () => {
    setup();

    expect(screen.getByTestId(ids.section)).toBeTruthy();
    expect(screen.getByTestId(ids.tilePlan)).toBeTruthy();
    expect(screen.getByTestId(ids.tileAverage)).toBeTruthy();
    expect(screen.getByTestId(ids.tileHeld)).toBeTruthy();
    expect(screen.getByTestId(ids.wallet(0))).toBeTruthy();
    expect(screen.getByTestId(ids.purchase(0))).toBeTruthy();
    expect(screen.getByText(/travel.currency.belowToday/)).toBeTruthy();
  });

  it("SHOULD open the actions of the section for someone who can edit", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.buy));
    fireEvent.press(screen.getByTestId(ids.alert));
    fireEvent.press(screen.getByTestId(ids.walletCreate));
    fireEvent.press(screen.getByTestId(ids.walletMark));
    fireEvent.press(screen.getByTestId(ids.count));
    fireEvent.press(screen.getByTestId(ids.walletUnmark(0)));

    expect(vm.onBuy).toHaveBeenCalled();
    expect(vm.onAlert).toHaveBeenCalled();
    expect(vm.onCreateWallet).toHaveBeenCalled();
    expect(vm.onMarkWallet).toHaveBeenCalled();
    expect(vm.onCount).toHaveBeenCalledWith("wallet-1");
    expect(vm.onUnmark).toHaveBeenCalledWith("wallet-1");
  });

  it("SHOULD hide every action for a reader", () => {
    setup({ canEdit: false });

    expect(screen.queryByTestId(ids.buy)).toBeNull();
    expect(screen.queryByTestId(ids.count)).toBeNull();
    expect(screen.queryByTestId(ids.walletCreate)).toBeNull();
  });

  it("SHOULD ask to set a plan WHEN there is none AND show the empty hint without purchases", () => {
    const vm = setup({
      isEmpty: true,
      view: currencyViewFixture({ plan: null, purchases: [], wallets: [] }),
    });

    expect(screen.getByTestId(ids.empty)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.plan));

    expect(vm.onPlan).toHaveBeenCalled();
  });

  it("SHOULD show the result of a finished plan AND the leftover with the exchange back after the trip", () => {
    const vm = setup({
      showLeftover: true,
      view: currencyViewFixture({
        exchangeResult: { brl: -4100, exchanges: 1 },
        leftover: { amount: 12000, brl: 67100 },
        plan: {
          alertRate: null,
          bought: 140000,
          finished: true,
          left: 10000,
          monthsLeft: 1,
          perMonth: 0,
          target: 150000,
        },
      }),
    });

    expect(screen.getByTestId(ids.leftover)).toBeTruthy();
    expect(screen.getByTestId(ids.result)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.exchangeBack));
    fireEvent.press(screen.getByTestId(ids.keep));

    expect(vm.onExchangeBack).toHaveBeenCalled();
    expect(vm.onKeepLeftover).toHaveBeenCalled();
  });

  it("SHOULD say there is no rate today AND show the finished plan result", () => {
    setup({
      versusToday: null,
      view: currencyViewFixture({
        plan: {
          alertRate: null,
          bought: 140000,
          finished: true,
          left: 10000,
          monthsLeft: 1,
          perMonth: 0,
          target: 150000,
        },
        todayRate: null,
      }),
    });

    expect(screen.getByText(/travel.currency.noRate/)).toBeTruthy();
    expect(screen.getByText(/travel.currency.plan.result/)).toBeTruthy();
  });

  it("SHOULD show the loading, the error with retry and nothing when hidden", () => {
    setup({ isLoading: true, view: undefined });
    expect(screen.getByTestId(ids.loading)).toBeTruthy();
  });

  it("SHOULD retry WHEN the load failed", () => {
    const vm = setup({ errorKey: "travel.currency.error", view: undefined });

    fireEvent.press(screen.getByText(/common.actions.tryAgain/));

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD render nothing WHEN hidden", () => {
    setup({ hidden: true });

    expect(screen.queryByTestId(ids.section)).toBeNull();
  });
});
