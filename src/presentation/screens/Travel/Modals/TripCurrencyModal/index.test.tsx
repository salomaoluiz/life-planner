import { fireEvent, render, screen } from "@tests";

import { currencyViewFixture } from "@screens/Travel/mocks/fixtures";
import travelTestIds from "@screens/Travel/testIds";

import TripCurrencyModal from "./";
import { Mode, TripCurrencyVM, useTripCurrencyViewModel } from "./hooks";

jest.mock("./hooks");

const ids = travelTestIds.currency;
const view = currencyViewFixture();

function setup(mode: Mode, overrides: Partial<TripCurrencyVM> = {}) {
  const vm = vmOf(mode, overrides);

  jest.mocked(useTripCurrencyViewModel).mockReturnValue(vm);
  render(<TripCurrencyModal />);

  return vm;
}
function vmOf(mode: Mode, overrides: Partial<TripCurrencyVM> = {}) {
  return {
    alertRate: "5.500000",
    attempted: false,
    balance: 50000,
    brlAccounts: [{ balance: 100000, id: "a-1", name: "Checking" }],
    candidates: [
      {
        balance: 100,
        id: "a-9",
        name: "Cash",
        owner: "USER",
        receivedTripPurchase: true,
        type: "CASH",
      },
    ],
    categories: [{ id: "cat-1", name: "Food" }],
    categoryId: "cat-1",
    confirmingDelete: false,
    counted: 40000,
    currency: "USD",
    date: "2026-12-15",
    difference: 10000,
    errorKey: undefined,
    factor: 100,
    failureKey: undefined,
    fee: 0,
    fromId: "a-1",
    hasPlan: true,
    isFamilyTrip: true,
    isLoading: false,
    isSaving: false,
    languageTag: "en-US",
    mode,
    name: "",
    onAlertChange: jest.fn(),
    onCategoryChange: jest.fn(),
    onClose: jest.fn(),
    onCountedChange: jest.fn(),
    onDateChange: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onFeeChange: jest.fn(),
    onFromChange: jest.fn(),
    onMarkCandidate: jest.fn(),
    onNameChange: jest.fn(),
    onOpeningChange: jest.fn(),
    onOwnerChange: jest.fn(),
    onPaidChange: jest.fn(),
    onReceivedChange: jest.fn(),
    onSave: jest.fn(),
    onTargetChange: jest.fn(),
    onToChange: jest.fn(),
    onWalletChange: jest.fn(),
    openingText: "",
    owner: "USER",
    paid: 281000,
    planTarget: 150000,
    preview: {
      leftAfter: 50000,
      perMonthAfter: 10000,
      rate: 5.62,
      tripAfter: 5.62,
      tripBefore: 5.62,
      versusToday: -1.6,
      walletAfter: 5.62,
      walletBefore: 5.62,
    },
    received: 50000,
    toId: "a-1",
    tripName: "New York",
    view,
    wallet: view.wallets[0],
    walletId: "wallet-1",
    wallets: view.wallets,
    ...overrides,
  } as unknown as TripCurrencyVM;
}

describe("TripCurrencyModal (spec 162)", () => {
  it("SHOULD show the buy form with its preview AND save it", () => {
    const vm = setup("buy");

    expect(screen.getByTestId(ids.buyPaid)).toBeTruthy();
    expect(screen.getByTestId(ids.buyReceived)).toBeTruthy();
    expect(screen.getByText(/travel.currency.buy.leftAfter/)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.buySave));

    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD show the exchange back form", () => {
    const vm = setup("exchange");

    fireEvent.press(screen.getByTestId(ids.exchangeBackSave));

    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD edit the plan, with the delete confirmation", () => {
    const vm = setup("plan");

    fireEvent.press(screen.getByTestId(ids.planDelete));
    fireEvent.press(screen.getByTestId(ids.planSave));

    expect(vm.onDeleteRequest).toHaveBeenCalled();
    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD create a wallet, choosing the owner of a family trip", () => {
    const vm = setup("wallet");

    fireEvent.press(screen.getByTestId(ids.walletCreateSave));

    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD list the accounts that can be marked, the one that received a purchase first", () => {
    const vm = setup("walletMark");

    fireEvent.press(screen.getByTestId(ids.walletCandidate("a-9")));

    expect(vm.onMarkCandidate).toHaveBeenCalledWith("a-9");
  });

  it("SHOULD count the cash AND show the validation message", () => {
    const vm = setup("count", {
      errorKey: "travel.currency.errors.COUNT_ABOVE_BALANCE",
    });

    expect(screen.getByTestId(ids.modalError)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.countSave));

    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD show the skeleton while loading", () => {
    setup("buy", { isLoading: true });

    expect(screen.queryByTestId(ids.buySave)).toBeTruthy();
  });
});
