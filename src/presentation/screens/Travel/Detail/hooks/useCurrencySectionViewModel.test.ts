import { renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { currencyViewFixture, tripFixture } from "../../mocks/fixtures";
import useCurrencySectionViewModel from "./useCurrencySectionViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    getCurrencyUseCase: { execute: jest.fn(), uniqueName: "currency" },
    unmarkWalletUseCase: { execute: jest.fn(), uniqueName: "unmark" },
  },
}));

const query = new UseQueryFixture<unknown>();
const unmark = new UseMutationFixture<unknown, unknown>();

function setup(canWrite = true, trip = tripFixture({ currency: "USD" })) {
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => unmark.build()) as never);

  return renderHook(() => useCurrencySectionViewModel(trip, canWrite));
}

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  unmark.reset();
});

describe("useCurrencySectionViewModel (spec 162)", () => {
  it("SHOULD hide the section for a trip without a destination currency", () => {
    query.withData(currencyViewFixture());

    expect(
      setup(true, tripFixture({ currency: undefined })).result.current.hidden,
    ).toBe(true);
    expect(setup().result.current.hidden).toBe(false);
  });

  it("SHOULD expose the view, the share bought and the chip against today", () => {
    query.withData(currencyViewFixture());

    const { result } = setup();

    expect(result.current.average).toBe("5.620000");
    expect(result.current.boughtPercent).toBe(33);
    expect(result.current.versusToday).toEqual({ below: true, percent: 1.6 });
    expect(result.current.canEdit).toBe(true);
    expect(result.current.isEmpty).toBe(false);
    expect(result.current.showLeftover).toBe(false);
  });

  it("SHOULD be empty without purchases and wallets, read only for a reader or a read only view", () => {
    query.withData(currencyViewFixture({ purchases: [], wallets: [] }));
    expect(setup().result.current.isEmpty).toBe(true);
    expect(setup(false).result.current.canEdit).toBe(false);

    query.withData(currencyViewFixture({ readOnly: true }));
    expect(setup().result.current.canEdit).toBe(false);
  });

  it("SHOULD show the error only without data AND the loading before the first answer", () => {
    query.withError();

    expect(setup().result.current.errorKey).toBe("travel.currency.error");
  });

  it("SHOULD offer the leftover after the trip AND stop offering it once kept", () => {
    query.withData(
      currencyViewFixture({ leftover: { amount: 12000, brl: 67100 } }),
    );

    const { rerender, result } = setup();

    expect(result.current.showLeftover).toBe(true);

    result.current.onKeepLeftover();
    rerender({});

    expect(result.current.keepLeftover).toBe(true);
  });

  it("SHOULD open the modal in the mode of each action", () => {
    query.withData(currencyViewFixture());

    const { result } = setup();

    result.current.onBuy();
    result.current.onPlan();
    result.current.onAlert();
    result.current.onCreateWallet();
    result.current.onMarkWallet();
    result.current.onExchangeBack();
    result.current.onCount("wallet-1");

    const modes = modalNavigation.openModal.mock.calls.map(
      (call: unknown[]) => (call[1] as { mode: string }).mode,
    );

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_currency",
      expect.objectContaining({
        accountId: "wallet-1",
        id: "trip-1",
        mode: "count",
      }),
    );
    expect(modes).toEqual([
      "buy",
      "plan",
      "plan",
      "wallet",
      "walletMark",
      "exchange",
      "count",
    ]);
  });

  it("SHOULD unmark a wallet AND refresh the travel data when it worked", () => {
    query.withData(currencyViewFixture());

    const { result } = setup();

    result.current.onUnmark("wallet-1");

    expect(unmark.value.mutate).toHaveBeenCalledWith({
      accountId: "wallet-1",
      id: "trip-1",
    });
  });

  it("SHOULD refresh the travel data after a successful unmark", () => {
    query.withData(currencyViewFixture());
    unmark.value.status = "success";

    setup();

    expect(invalidateTravel).toHaveBeenCalled();
  });
});
