import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import AccountDTO from "@application/dto/financial/AccountDTO";
import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useTripSplit from "@screens/Travel/hooks/useTripSplit";

import {
  settlementFixture,
  splitFixture,
  tripFixture,
} from "../../../mocks/fixtures";
import useSettlementViewModel from "./useSettlementViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwnerScopedQuery");
jest.mock("@screens/Travel/hooks/useTripSplit");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@screens/Financial/hooks/invalidateFinanceData");
jest.mock("@application/useCases", () => ({
  useCases: {
    createTripSettlementUseCase: { execute: jest.fn() },
    getFinancialAccountsUseCase: { execute: jest.fn() },
    getFxRateUseCase: { execute: jest.fn() },
    getSettlementCandidatesUseCase: { execute: jest.fn() },
    getTripSettlementsUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    updateTripSettlementUseCase: { execute: jest.fn() },
  },
}));

const trip = new UseQueryFixture<unknown>();
const stored = new UseQueryFixture<unknown>();
const candidates = new UseQueryFixture<unknown>();
const split = new UseQueryFixture<unknown>();
const accounts = new UseQueryFixture<unknown>();

function account(id: string, name: string, overrides = {}) {
  return new AccountDTO({
    balance: 0,
    currency: "BRL",
    icon: "bank",
    id,
    name,
    owner: "USER",
    ownerId: "user-1",
    status: "ACTIVE",
    ...overrides,
  });
}
function setup(params: Record<string, string> = { tripId: "trip-1" }) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);

  return renderHook(() => useSettlementViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  stored.reset().withData({ items: [], nextCursor: null });
  candidates.reset().withData({ accounts: {}, categories: {}, items: [] });
  split.reset().withData(
    splitFixture({
      settlement: {
        allSettled: false,
        count: 0,
        last: null,
        leftToSettle: 94000,
        paid: 0,
        received: 0,
        suggestion: [{ amount: 94000, from: "TRAVELER:tr-2", to: "HOUSEHOLD" }],
      },
    }),
  );
  accounts.reset().withData({
    accounts: [
      account("a-2", "Savings"),
      account("a-1", "Checking", { isFavorite: true }),
      account("a-3", "Dollars", { currency: "USD" }),
    ],
    owners: [{ archived: false, id: "user-1" }],
  });
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    const key = props.cacheKey.join("/");

    if (key.includes("candidates")) {
      return candidates.build();
    }

    return (
      key.includes("settlements") ? stored.build() : trip.build()
    ) as never;
  }) as never);
  jest.mocked(useTripSplit).mockImplementation((() => split.build()) as never);
  jest
    .mocked(useOwnerScopedQuery)
    .mockImplementation((() => accounts.build()) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);
  jest.mocked(invalidateFinanceData).mockResolvedValue(undefined);
  jest.mocked(useCases.getFxRateUseCase.execute).mockResolvedValue({
    currency: "EUR",
    date: "2027-04-13",
    quotedAt: "x",
    rate: "6",
    source: "AWESOMEAPI",
  });
});

describe("useSettlementViewModel (spec 160 FR 22)", () => {
  it("SHOULD start with the first debtor paying the household the suggested amount", () => {
    const { result } = setup();

    expect(result.current.fromKey).toBe("TRAVELER:tr-2");
    expect(result.current.toKey).toBe("HOUSEHOLD");
    expect(result.current.amount).toBe(94000);
    expect(result.current.effectiveMode).toBe("CREATE");
    expect(result.current.modes).toEqual(["CREATE", "LINK", "NONE"]);
    expect(result.current.accountId).toBe("a-1");
    expect(result.current.accountOptions.map((option) => option.label)).toEqual(
      ["Checking", "Savings"],
    );
  });

  it("SHOULD take the group, the amount AND the sides the screen passes", () => {
    const { result } = setup({
      amount: "44000",
      from: "TRAVELER:tr-2",
      to: "HOUSEHOLD",
      tripId: "trip-1",
    });

    expect(result.current.amount).toBe(44000);
  });

  it("SHOULD show the effect before saving AND flag an overpayment", () => {
    const { result } = setup();

    expect(result.current.lines).toEqual([
      { after: 89000, before: 183000, key: "HOUSEHOLD" },
      { after: 0, before: -94000, key: "TRAVELER:tr-2" },
    ]);
    expect(result.current.overpaid).toBe(0);

    act(() => result.current.onAmount(100000));

    expect(result.current.overpaid).toBe(6000);
  });

  it("SHOULD create the payment with the account AND refresh trip and finance data", async () => {
    const { result } = setup();

    act(() => result.current.onNote("  Pix  "));
    await act(async () => result.current.onSave());

    expect(useCases.createTripSettlementUseCase.execute).toHaveBeenCalledWith({
      accountId: "a-1",
      amount: 94000,
      currency: "BRL",
      date: expect.any(String),
      financeMode: "CREATE",
      from: "TRAVELER:tr-2",
      kind: "PAYMENT",
      note: "Pix",
      to: "HOUSEHOLD",
      tripId: "trip-1",
    });
    expect(invalidateTravel).toHaveBeenCalled();
    expect(invalidateFinanceData).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  });

  it("SHOULD only offer the trip WHEN it is guest to guest AND a waive", () => {
    const { result } = setup({
      from: "TRAVELER:tr-2",
      to: "GROUP:g",
      tripId: "trip-1",
    });

    expect(result.current.modes).toEqual(["NONE"]);
    expect(result.current.effectiveMode).toBe("NONE");

    act(() => result.current.onTo("HOUSEHOLD"));
    expect(result.current.modes).toEqual(["CREATE", "LINK", "NONE"]);

    act(() => result.current.onWaived());
    expect(result.current.modes).toEqual(["NONE"]);
  });

  it("SHOULD link a candidate AND take its amount", async () => {
    candidates.withData({
      accounts: {},
      categories: {},
      items: [
        {
          accountId: "a-1",
          categoryId: "c",
          date: "2027-03-24",
          description: "Pix",
          id: "row-9",
          value: 44000,
        },
      ],
    });

    const { result } = setup();

    act(() => result.current.onMode("LINK"));

    expect(result.current.candidates).toHaveLength(1);
    expect(result.current.canSave).toBe(false);

    act(() => result.current.onCandidate("row-9"));
    await act(async () => result.current.onSave());

    expect(useCases.createTripSettlementUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        financeMode: "LINK",
        transactionId: "row-9",
      }),
    );
  });

  it("SHOULD read the rate of the day for the trip currency AND send the typed one", async () => {
    const { result } = setup();

    act(() => result.current.onMode("NONE"));
    act(() => result.current.onCurrency("EUR"));
    await act(async () => undefined);

    expect(result.current.rate?.rate).toBe("6");

    act(() => result.current.onManualRate("5.5"));
    act(() => result.current.onEditRate());
    await act(async () => result.current.onSave());

    expect(useCases.createTripSettlementUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ currency: "EUR", fxRate: "5.5" }),
    );
    expect(result.current.editingRate).toBe(true);
  });

  it("SHOULD not save without a rate for a foreign currency", async () => {
    jest
      .mocked(useCases.getFxRateUseCase.execute)
      .mockRejectedValue(new Error());

    const { result } = setup();

    act(() => result.current.onMode("NONE"));
    act(() => result.current.onCurrency("EUR"));
    await act(async () => undefined);

    expect(result.current.rateMissing).toBe(true);
    expect(result.current.canSave).toBe(false);
  });

  it("SHOULD fill the form of a stored payment AND edit it", async () => {
    stored.withData({
      items: [
        settlementFixture({
          financeMode: "NONE",
          from: "TRAVELER:tr-2",
          id: "s-9",
          note: "dinner",
        }),
      ],
      nextCursor: null,
    });

    const { result } = setup({ settlementId: "s-9", tripId: "trip-1" });

    expect(result.current.isEditing).toBe(true);
    expect(result.current.amount).toBe(50000);
    expect(result.current.note).toBe("dinner");
    expect(result.current.effectiveMode).toBe("NONE");

    act(() => result.current.onAmount(60000));
    await act(async () => result.current.onSave());

    expect(useCases.updateTripSettlementUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 60000, id: "s-9" }),
    );
    expect(
      jest.mocked(useCases.updateTripSettlementUseCase.execute).mock
        .calls[0][0],
    ).not.toHaveProperty("kind");
  });

  it("SHOULD keep the sheet open AND flag the failure WHEN saving fails", async () => {
    jest
      .mocked(useCases.createTripSettlementUseCase.execute)
      .mockRejectedValue(new Error("boom"));

    const { result } = setup();

    await act(async () => result.current.onSave());

    expect(result.current.failed).toBe(true);
    expect(result.current.saving).toBe(false);
    expect(modalNavigation.closeModal).not.toHaveBeenCalled();
  });

  it("SHOULD move the receiver WHEN the payer becomes the same group", () => {
    const { result } = setup();

    act(() => result.current.onFrom("HOUSEHOLD"));

    expect(result.current.toKey).toBe("TRAVELER:tr-2");
    expect(result.current.groupOptions).toHaveLength(2);
    expect(result.current.labelOf("HOUSEHOLD")).toBe("travel.split.household");
  });

  it("SHOULD report loading while the trip is unknown", () => {
    trip.reset().withIsFetching(true);

    const { result } = setup();

    expect(result.current.isLoading).toBe(true);
  });
});
