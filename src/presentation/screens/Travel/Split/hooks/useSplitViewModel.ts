import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  BulkSharesResult,
  SplitItem,
  SplitItemsPage,
  SplitItemsState,
  TripSplit,
} from "@domain/entities/travel/TripSplitEntities";
import { useQuery } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useTripSplit from "@screens/Travel/hooks/useTripSplit";
import { localToday } from "@screens/Travel/models/tripDates";

export type SplitFilter = "all" | "guest" | "ours" | "shared" | "undecided";
export type SplitTab = "balances" | "expenses";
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
  const { id } = useLocalSearchParams<{ id: string }>();
  const { openModal } = useModalNavigation();
  const [tab, setTab] = useState<SplitTab>("balances");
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
  const trip = tripQuery.data;
  const split = splitQuery.data;
  const first = itemsQuery.data;

  // Another filter starts again from the first page.
  useEffect(() => {
    setExtra([]);
  }, [filter]);

  const items: SplitItem[] = useMemo(
    () => [...(first?.items ?? []), ...extra.flatMap((page) => page.items)],
    [first, extra],
  );
  const nextCursor =
    extra.length > 0 ? extra[extra.length - 1].nextCursor : first?.nextCursor;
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
      (splitQuery.error && !split) || (itemsQuery.error && !first)
        ? ("travel.split.unavailable" as const)
        : undefined,
    filter,
    hasMore: !!nextCursor,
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
    onEditGuestExpense: (expenseId: string) =>
      openModal("travel_split_guest", { expenseId, tripId: id }),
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
    onRetry: async () => {
      await Promise.all([splitQuery.refetch(), itemsQuery.refetch()]);
    },
    onSetup: () => openModal("travel_split_setup", { tripId: id }),
    onTab: (next: SplitTab) => setTab(next),
    split: split as TripSplit | undefined,
    tab,
    trip,
  };
}
