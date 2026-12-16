import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import AccountDTO from "@application/dto/financial/AccountDTO";
import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { currencyViewFixture, tripFixture } from "../../../mocks/fixtures";
import useTripCurrencyViewModel from "./useTripCurrencyViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwnerScopedQuery");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@screens/Financial/hooks/invalidateFinanceData");
jest.mock("@application/useCases", () => ({
  useCases: new Proxy(
    {},
    {
      get: (_target, name) => ({
        execute: jest.fn(),
        uniqueName: String(name),
      }),
    },
  ),
}));

const trip = new UseQueryFixture<unknown>();
const view = new UseQueryFixture<unknown>();
const candidates = new UseQueryFixture<unknown>();
const categories = new UseQueryFixture<unknown>();
const accounts = new UseQueryFixture<unknown>();
const mutations: Record<string, UseMutationFixture<unknown, unknown>> = {};

function account(id: string, name: string, overrides = {}) {
  return new AccountDTO({
    balance: 100000,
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
function mutationOf(name: string) {
  mutations[name] ??= new UseMutationFixture<unknown, unknown>();

  return mutations[name];
}
function setup(
  params: Record<string, string> = {
    id: "trip-1",
    mode: "buy",
    ownerId: "user-1",
  },
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);

  return renderHook(() => useTripCurrencyViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(mutations).forEach((name) => delete mutations[name]);
  trip.reset().withData(tripFixture({ currency: "USD" }));
  view.reset().withData(currencyViewFixture());
  candidates.reset().withData([]);
  categories.reset().withData([
    { id: "cat-1", name: "Food", status: "ACTIVE", type: "EXPENSE" },
    { id: "cat-2", name: "Salary", status: "ACTIVE", type: "INCOME" },
  ]);
  accounts.reset().withData({
    accounts: [
      account("a-2", "Savings"),
      account("a-1", "Checking", { isFavorite: true }),
    ],
    owners: [{ archived: false, id: "user-1" }],
  });
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    const key = props.cacheKey.join("/");

    if (key.includes("candidates")) {
      return candidates.build();
    }
    if (key.includes("budgetCategories") || key.includes("categories")) {
      return categories.build();
    }

    return (key.includes("currency") ? view.build() : trip.build()) as never;
  }) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      mutationOf(props.cacheKey[0]).build()) as never);
  jest
    .mocked(useOwnerScopedQuery)
    .mockImplementation((() => accounts.build()) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);
  jest.mocked(invalidateFinanceData).mockResolvedValue(undefined);
});

describe("useTripCurrencyViewModel (spec 162)", () => {
  it("SHOULD default the origin to the favorite account in R$ AND the wallet to the first one", () => {
    const { result } = setup();

    expect(result.current.mode).toBe("buy");
    expect(result.current.fromId).toBe("a-1");
    expect(result.current.walletId).toBe("wallet-1");
    expect(result.current.brlAccounts.map((item) => item.id)).toEqual([
      "a-1",
      "a-2",
    ]);
    expect(result.current.isLoading).toBe(false);
  });

  it("SHOULD preview the purchase with the fee AND refuse an empty one", () => {
    const { result } = setup();

    act(() => {
      result.current.onPaidChange(278000);
      result.current.onFeeChange(3000);
      result.current.onReceivedChange(50000);
    });

    expect(result.current.preview?.rate).toBeCloseTo(5.62, 6);

    act(() => result.current.onReceivedChange(0));
    act(() => result.current.onSave());

    expect(result.current.errorKey).toBe("travel.currency.errors.generic");
  });

  it("SHOULD send the purchase with the fee, the origin and the wallet", () => {
    const { result } = setup();

    act(() => {
      result.current.onPaidChange(278000);
      result.current.onFeeChange(3000);
      result.current.onReceivedChange(50000);
    });
    act(() => result.current.onSave());

    expect(mutations.registerPurchaseUseCase.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        fee: 3000,
        fromAccountId: "a-1",
        id: "trip-1",
        paid: 278000,
        received: 50000,
        walletAccountId: "wallet-1",
      }),
    );
  });

  it("SHOULD send the exchange back with its own amounts", () => {
    const { result } = setup({
      id: "trip-1",
      mode: "exchange",
      ownerId: "user-1",
    });

    act(() => {
      result.current.onPaidChange(12000);
      result.current.onReceivedChange(63000);
    });
    act(() => result.current.onSave());

    expect(mutations.exchangeBackUseCase.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        amountOut: 12000,
        received: 63000,
        toAccountId: "a-1",
        walletAccountId: "wallet-1",
      }),
    );
  });

  it("SHOULD save the plan with the alert rate AND clear the alert when emptied", () => {
    const { result } = setup({ id: "trip-1", mode: "plan", ownerId: "user-1" });

    expect(result.current.planTarget).toBe(150000);
    expect(result.current.alertRate).toBe("5.500000");

    act(() => result.current.onAlertChange("5,4"));
    act(() => result.current.onSave());

    expect(mutations.saveCurrencyPlanUseCase.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ alertRate: "5.400000", target: 150000 }),
    );

    act(() => result.current.onAlertChange(""));
    act(() => result.current.onSave());

    expect(
      mutations.saveCurrencyPlanUseCase.value.mutate,
    ).toHaveBeenLastCalledWith(expect.objectContaining({ alertRate: null }));
  });

  it("SHOULD ask for confirmation before deleting the plan", () => {
    const { result } = setup({ id: "trip-1", mode: "plan", ownerId: "user-1" });

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmingDelete).toBe(true);

    act(() => result.current.onDeleteConfirm());
    expect(
      mutations.deleteCurrencyPlanUseCase.value.mutate,
    ).toHaveBeenCalledWith("trip-1");

    act(() => result.current.onDeleteCancel());
    expect(result.current.confirmingDelete).toBe(false);
  });

  it("SHOULD create a wallet with a name AND refuse it without one", () => {
    const { result } = setup({
      id: "trip-1",
      mode: "wallet",
      ownerId: "user-1",
    });

    act(() => result.current.onSave());
    expect(mutations.createWalletUseCase.value.mutate).not.toHaveBeenCalled();

    act(() => result.current.onNameChange("Dólares"));
    act(() => result.current.onSave());

    expect(mutations.createWalletUseCase.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "trip-1", name: "Dólares", owner: "USER" }),
    );
  });

  it("SHOULD mark a candidate with the opening rate typed", () => {
    candidates.withData([
      { id: "a-9", name: "Cash", receivedTripPurchase: true },
    ]);

    const { result } = setup({
      id: "trip-1",
      mode: "walletMark",
      ownerId: "user-1",
    });

    act(() => result.current.onOpeningChange("5,40"));
    act(() => result.current.onMarkCandidate("a-9"));

    expect(mutations.markWalletUseCase.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ accountId: "a-9", openingRate: "5.400000" }),
    );
  });

  it("SHOULD record the difference of a cash count, refusing a count above the balance", () => {
    const { result } = setup({
      accountId: "wallet-1",
      id: "trip-1",
      mode: "count",
      ownerId: "user-1",
    });

    expect(result.current.balance).toBe(50000);
    expect(result.current.categories.map((item) => item.id)).toEqual(["cat-1"]);

    act(() => {
      result.current.onCountedChange(40000);
      result.current.onCategoryChange("cat-1");
    });

    expect(result.current.difference).toBe(10000);

    act(() => result.current.onSave());

    expect(mutations.countCashUseCase.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        accountId: "wallet-1",
        categoryId: "cat-1",
        counted: 40000,
      }),
    );

    act(() => result.current.onCountedChange(60000));
    act(() => result.current.onSave());

    expect(result.current.errorKey).toBe(
      "travel.currency.errors.COUNT_ABOVE_BALANCE",
    );
  });

  it("SHOULD close the modal AND refresh the data WHEN a write worked", () => {
    setup();
    mutationOf("registerPurchaseUseCase").withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(invalidateFinanceData).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD word the refusal of the API", () => {
    mutationOf("registerPurchaseUseCase").withError(
      new TripRefused("PURCHASE_FROM_NOT_BRL") as never,
    );

    expect(setup().result.current.failureKey).toBe(
      "travel.currency.errors.PURCHASE_FROM_NOT_BRL",
    );

    mutationOf("registerPurchaseUseCase").withError();

    expect(setup().result.current.failureKey).toBe(
      "travel.currency.errors.generic",
    );
  });
});
