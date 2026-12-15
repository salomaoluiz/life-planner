import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  settlementFixture,
  splitFixture,
  splitItemFixture,
  tripFixture,
} from "../../mocks/fixtures";
import useSplitViewModel from "./useSplitViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@screens/Financial/hooks/invalidateFinanceData");
jest.mock("@application/useCases", () => ({
  useCases: {
    bulkTripSharesUseCase: { execute: jest.fn() },
    deleteTripSettlementUseCase: { execute: jest.fn() },
    getSplitItemsUseCase: { execute: jest.fn() },
    getTripSettlementsUseCase: { execute: jest.fn() },
    getTripSplitUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    waiveTripDebtUseCase: { execute: jest.fn() },
  },
}));

const trip = new UseQueryFixture<unknown>();
const split = new UseQueryFixture<unknown>();
const items = new UseQueryFixture<unknown>();
const settlements = new UseQueryFixture<unknown>();

function setup(params: Record<string, string> = {}) {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ id: "trip-1", ...params });
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    if (props.cacheKey.includes("items")) {
      return items.build();
    }
    if (props.cacheKey.includes("settlements")) {
      return settlements.build();
    }

    return props.cacheKey.includes("split") ? split.build() : trip.build();
  }) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);
  jest.mocked(invalidateFinanceData).mockResolvedValue(undefined);

  return renderHook(() => useSplitViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  split.reset().withData(splitFixture());
  items.reset().withData({ items: [splitItemFixture()], nextCursor: "c1" });
  settlements
    .reset()
    .withData({ items: [settlementFixture()], nextCursor: "s-c1" });
});

describe("useSplitViewModel (spec 159 FR 23)", () => {
  it("SHOULD give the split, the items AND start on the balances", () => {
    const { result } = setup();

    expect(result.current.tab).toBe("balances");
    expect(result.current.filter).toBe("all");
    expect(result.current.items).toHaveLength(1);
    expect(result.current.hasMore).toBe(true);
    expect(result.current.canWrite).toBe(true);
    expect(result.current.counts?.undecided).toBe(2);
  });

  it("SHOULD change tab AND filter, AND open the modals", () => {
    const { result } = setup();

    act(() => result.current.onTab("expenses"));
    act(() => result.current.onFilter("undecided"));

    expect(result.current.tab).toBe("expenses");
    expect(result.current.filter).toBe("undecided");

    result.current.onSetup();
    result.current.onAddGuestExpense();
    result.current.onItem(splitItemFixture());
    result.current.onItem(
      splitItemFixture({ target: { id: "ge-1", kind: "GUEST_EXPENSE" } }),
    );
    result.current.onEditGuestExpense("ge-2");

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_split_setup",
      {
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_split_share",
      {
        targetId: "tx-1",
        targetKind: "TRANSACTION",
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_split_guest",
      {
        expenseId: "ge-1",
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_split_guest",
      {
        expenseId: "ge-2",
        tripId: "trip-1",
      },
    );
  });

  it("SHOULD go back to the trip", () => {
    setup().result.current.onBack();

    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]",
    });
  });

  it("SHOULD load the next page AND append it", async () => {
    jest.mocked(useCases.getSplitItemsUseCase.execute).mockResolvedValue({
      items: [
        splitItemFixture({
          description: "Taxi",
          target: { id: "tx-2", kind: "TRANSACTION" },
        }),
      ],
      nextCursor: null,
    });

    const { result } = setup();

    await act(async () => result.current.onLoadMore());

    expect(useCases.getSplitItemsUseCase.execute).toHaveBeenCalledWith({
      cursor: "c1",
      id: "trip-1",
      state: "ALL",
    });
    expect(result.current.items.map((item) => item.description)).toEqual([
      "Jantar",
      "Taxi",
    ]);
    expect(result.current.hasMore).toBe(false);
  });

  it("SHOULD not load more WHEN there is no next page", async () => {
    items.withData({ items: [], nextCursor: null });

    const { result } = setup();

    await act(async () => result.current.onLoadMore());

    expect(useCases.getSplitItemsUseCase.execute).not.toHaveBeenCalled();
  });

  it("SHOULD bulk change everything without a split AND refetch", async () => {
    jest
      .mocked(useCases.bulkTripSharesUseCase.execute)
      .mockResolvedValue({ changed: 2 });

    const { result } = setup();

    await act(async () => result.current.onBulk("EQUAL_ALL"));

    expect(useCases.bulkTripSharesUseCase.execute).toHaveBeenCalledWith({
      action: "EQUAL_ALL",
      filter: "UNDECIDED",
      id: "trip-1",
    });
    expect(invalidateTravel).toHaveBeenCalledTimes(1);
    expect(result.current.actionFailed).toBe(false);
  });

  it("SHOULD flag a failed bulk change", async () => {
    jest
      .mocked(useCases.bulkTripSharesUseCase.execute)
      .mockRejectedValue(new Error("boom"));

    const { result } = setup();

    await act(async () => result.current.onBulk("OURS"));

    expect(result.current.actionFailed).toBe(true);
    expect(result.current.busy).toBe(false);
  });

  it("SHOULD report an error only WHEN there is nothing to show AND retry both reads", async () => {
    const refetchSplit = jest.fn();
    const refetchItems = jest.fn();

    split.reset().withError();
    items.reset().withError();
    jest.mocked(useQuery).mockImplementation(((props: {
      cacheKey: string[];
    }) => {
      if (props.cacheKey.includes("items")) {
        return { ...items.build(), refetch: refetchItems };
      }

      return props.cacheKey.includes("split")
        ? { ...split.build(), refetch: refetchSplit }
        : trip.build();
    }) as never);
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });

    const { result } = renderHook(() => useSplitViewModel());

    expect(result.current.errorKey).toBe("travel.split.unavailable");

    await act(async () => result.current.onRetry());

    expect(refetchSplit).toHaveBeenCalled();
    expect(refetchItems).toHaveBeenCalled();
  });

  it("SHOULD be read only for an archived trip", () => {
    trip.withData(tripFixture({ readOnly: true }));

    expect(setup().result.current.canWrite).toBe(false);
  });
});

describe("settlements tab (spec 160 FR 21)", () => {
  it("SHOULD open on the tab the Home line asks for AND list the settlements", () => {
    const { result } = setup({ tab: "settlements" });

    expect(result.current.tab).toBe("settlements");
    expect(result.current.settlements).toHaveLength(1);
    expect(result.current.hasMoreSettlements).toBe(true);
  });

  it("SHOULD open the payment modal empty, with a suggestion AND for an edit", () => {
    const { result } = setup({ tab: "settlements" });

    result.current.onRecord();
    result.current.onRecord({
      amount: 44000,
      from: "GROUP:g",
      to: "HOUSEHOLD",
    });
    result.current.onEditSettlement(settlementFixture({ id: "s-9" }));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_settlement",
      {
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_settlement",
      {
        amount: "44000",
        from: "GROUP:g",
        to: "HOUSEHOLD",
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_settlement",
      {
        settlementId: "s-9",
        tripId: "trip-1",
      },
    );
  });

  it("SHOULD ask before deleting, then delete AND refresh trip and finance data", async () => {
    const { result } = setup({ tab: "settlements" });
    const settlement = settlementFixture({ id: "s-9" });

    act(() => result.current.onRowMenu("s-9"));
    act(() => result.current.onDeleteRequest(settlement));

    expect(result.current.pendingDelete).toBe(settlement);
    expect(result.current.rowMenu).toBeUndefined();

    await act(async () => result.current.onDeleteConfirm());

    expect(useCases.deleteTripSettlementUseCase.execute).toHaveBeenCalledWith(
      "s-9",
    );
    expect(invalidateFinanceData).toHaveBeenCalled();
    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.pendingDelete).toBeUndefined();
  });

  it("SHOULD drop the pending delete on cancel AND do nothing to confirm nothing", async () => {
    const { result } = setup({ tab: "settlements" });

    await act(async () => result.current.onDeleteConfirm());
    expect(useCases.deleteTripSettlementUseCase.execute).not.toHaveBeenCalled();

    act(() => result.current.onDeleteRequest(settlementFixture()));
    act(() => result.current.onDeleteCancel());

    expect(result.current.pendingDelete).toBeUndefined();
  });

  it("SHOULD waive a small debt AND flag a failure", async () => {
    const { result } = setup({ tab: "settlements" });

    await act(async () => result.current.onWaive("TRAVELER:tr-2"));

    expect(useCases.waiveTripDebtUseCase.execute).toHaveBeenCalledWith({
      group: "TRAVELER:tr-2",
      id: "trip-1",
    });

    jest
      .mocked(useCases.waiveTripDebtUseCase.execute)
      .mockRejectedValue(new Error("boom"));
    await act(async () => result.current.onWaive("TRAVELER:tr-2"));

    expect(result.current.actionFailed).toBe(true);
  });

  it("SHOULD load the next page of settlements", async () => {
    jest.mocked(useCases.getTripSettlementsUseCase.execute).mockResolvedValue({
      items: [settlementFixture({ id: "s-2" })],
      nextCursor: null,
    });

    const { result } = setup({ tab: "settlements" });

    await act(async () => result.current.onLoadMoreSettlements());

    expect(useCases.getTripSettlementsUseCase.execute).toHaveBeenCalledWith({
      cursor: "s-c1",
      id: "trip-1",
    });
    expect(result.current.settlements).toHaveLength(2);
    expect(result.current.hasMoreSettlements).toBe(false);

    await act(async () => result.current.onLoadMoreSettlements());

    expect(useCases.getTripSettlementsUseCase.execute).toHaveBeenCalledTimes(1);
  });
});
