import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  SettlementsPage,
  TripSettlement,
} from "@domain/entities/travel/TripSettlementEntities";
import {
  BulkSharesResult,
  SplitItem,
  SplitItemsPage,
  SplitItemsState,
  TripSplit,
} from "@domain/entities/travel/TripSplitEntities";
import { useQuery } from "@infrastructure/fetcher";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useTripSplit from "@screens/Travel/hooks/useTripSplit";
import { localToday } from "@screens/Travel/models/tripDates";

export type SplitFilter = "all" | "guest" | "ours" | "shared" | "undecided";
export type SplitTab = "balances" | "expenses" | "settlements";
export type SplitVM = ReturnType<typeof useSplitViewModel>;

export default useSplitViewModel;

const STATE_OF: Record<SplitFilter, SplitItemsState> = {
  all: "ALL",
  guest: "GUEST",
  ours: "OURS",
  shared: "SHARED",
  undecided: "UNDECIDED",
};

// Spec 159 FR 23 ("Web · Tela Divisão"): the tabs Balances / Expenses, the filters, keyset pages of 50 behind "Load
// more" and the bulk actions on the whole "Without split" filter.
function useSplitViewModel() {
  const { id, tab: initialTab } = useLocalSearchParams<{
    id: string;
    tab?: string;
  }>();
  const { openModal } = useModalNavigation();
  const [tab, setTab] = useState<SplitTab>(
    initialTab === "settlements" ? "settlements" : "balances",
  );
  const [extraSettlements, setExtraSettlements] = useState<SettlementsPage[]>(
    [],
  );
  const [rowMenu, setRowMenu] = useState<string>();
  const [pendingDelete, setPendingDelete] = useState<TripSettlement>();
  const [filter, setFilter] = useState<SplitFilter>("all");
  const [extra, setExtra] = useState<SplitItemsPage[]>([]);
  const [actionFailed, setActionFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () =>
      useCases.getTripUseCase.execute({ id, today: localToday() }),
  });
  const splitQuery = useTripSplit(id);
  const state = STATE_OF[filter];
  const itemsQuery = useQuery<SplitItemsPage>({
    cacheKey: travelKeys.splitItems(id, state),
    fetch: async () => useCases.getSplitItemsUseCase.execute({ id, state }),
    keepPreviousData: true,
  });
  const settlementsQuery = useQuery<SettlementsPage>({
    cacheKey: travelKeys.settlements(id),
    enabled: tab === "settlements",
    fetch: async () => useCases.getTripSettlementsUseCase.execute({ id }),
  });
  const trip = tripQuery.data;
  const split = splitQuery.data;
  const first = itemsQuery.data;

  // Another filter starts again from the first page.
  useEffect(() => {
    setExtra([]);
  }, [filter]);
  // A refetch of the first page (any settlement write) starts the list again.
  useEffect(() => {
    setExtraSettlements([]);
  }, [settlementsQuery.data]);

  const items: SplitItem[] = useMemo(
    () => [...(first?.items ?? []), ...extra.flatMap((page) => page.items)],
    [first, extra],
  );
  const nextCursor =
    extra.length > 0 ? extra[extra.length - 1].nextCursor : first?.nextCursor;
  const settlements: TripSettlement[] = useMemo(
    () => [
      ...(settlementsQuery.data?.items ?? []),
      ...extraSettlements.flatMap((page) => page.items),
    ],
    [settlementsQuery.data, extraSettlements],
  );
  const settlementsCursor =
    extraSettlements.length > 0
      ? extraSettlements[extraSettlements.length - 1].nextCursor
      : settlementsQuery.data?.nextCursor;
  const canWrite = !!trip && !trip.readOnly;

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setActionFailed(false);

    try {
      await action();
      await invalidateTravel();
    } catch {
      setActionFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return {
    actionFailed,
    busy,
    canWrite,
    counts: split?.counts,
    errorKey:
      (splitQuery.error && !split) ||
      (itemsQuery.error && !first) ||
      (settlementsQuery.error && !settlementsQuery.data)
        ? ("travel.split.unavailable" as const)
        : undefined,
    filter,
    hasMore: !!nextCursor,
    hasMoreSettlements: !!settlementsCursor,
    isLoading:
      (splitQuery.isFetching && !split) || (!trip && tripQuery.isFetching),
    items,
    onAddGuestExpense: () => openModal("travel_split_guest", { tripId: id }),
    onBack: () =>
      router.push({
        params: { id },
        pathname: "/travel/trip/[id]",
      } as never),
    onBulk: async (action: "EQUAL_ALL" | "OURS" | "UNDECIDED") =>
      run(
        async (): Promise<BulkSharesResult> =>
          useCases.bulkTripSharesUseCase.execute({
            action,
            filter: "UNDECIDED",
            id,
          }),
      ),
    onDeleteCancel: () => setPendingDelete(undefined),
    onDeleteConfirm: async () => {
      if (!pendingDelete) {
        return;
      }

      await run(async () => {
        await useCases.deleteTripSettlementUseCase.execute(pendingDelete.id);
        await invalidateFinanceData();
      });
      setPendingDelete(undefined);
    },
    onDeleteRequest: (settlement: TripSettlement) => {
      setRowMenu(undefined);
      setPendingDelete(settlement);
    },
    onEditGuestExpense: (expenseId: string) =>
      openModal("travel_split_guest", { expenseId, tripId: id }),
    onEditSettlement: (settlement: TripSettlement) => {
      setRowMenu(undefined);
      openModal("travel_settlement", {
        settlementId: settlement.id,
        tripId: id,
      });
    },
    onFilter: (next: SplitFilter) => setFilter(next),
    onItem: (item: SplitItem) =>
      item.target.kind === "GUEST_EXPENSE"
        ? openModal("travel_split_guest", {
            expenseId: item.target.id,
            tripId: id,
          })
        : openModal("travel_split_share", {
            targetId: item.target.id,
            targetKind: item.target.kind,
            tripId: id,
          }),
    onLoadMore: async () => {
      if (!nextCursor) {
        return;
      }

      const page = await useCases.getSplitItemsUseCase.execute({
        cursor: nextCursor,
        id,
        state,
      });

      setExtra((current) => [...current, page]);
    },
    onLoadMoreSettlements: async () => {
      if (!settlementsCursor) {
        return;
      }

      const page = await useCases.getTripSettlementsUseCase.execute({
        cursor: settlementsCursor,
        id,
      });

      setExtraSettlements((current) => [...current, page]);
    },
    onRecord: (payment?: { amount: number; from: string; to: string }) =>
      openModal(
        "travel_settlement",
        payment
          ? {
              amount: String(payment.amount),
              from: payment.from,
              to: payment.to,
              tripId: id,
            }
          : { tripId: id },
      ),
    onRetry: async () => {
      await Promise.all([
        splitQuery.refetch(),
        itemsQuery.refetch(),
        settlementsQuery.refetch(),
      ]);
    },
    onRowMenu: setRowMenu,
    onSetup: () => openModal("travel_split_setup", { tripId: id }),
    onTab: (next: SplitTab) => setTab(next),
    onWaive: async (group: string) =>
      run(async () => {
        await useCases.waiveTripDebtUseCase.execute({ group, id });
        await invalidateFinanceData();
      }),
    pendingDelete,
    rowMenu,
    settlements,
    split: split as TripSplit | undefined,
    tab,
    trip,
  };
}
