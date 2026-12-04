import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  Trip,
  TripGroup,
  TripPage,
  TripStatus,
} from "@domain/entities/travel/TripEntities";
import { refetchStaleFetcherData, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { localToday } from "@screens/Travel/models/tripDates";
import TripUIModel from "@screens/Travel/models/TripUIModel";

export interface PastYearGroup {
  items: TripUIModel[];
  year: string;
}
export type TripsTab = "past" | "upcoming";

export type TripsVM = ReturnType<typeof useTripsViewModel>;

export default useTripsViewModel;

// FR 21: the timeline groups by the start year, newest first (the API already sends the trips newest first).
function groupByYear(trips: TripUIModel[]): PastYearGroup[] {
  const groups: PastYearGroup[] = [];

  for (const trip of trips) {
    const year = trip.trip.startDate.slice(0, 4);
    const last = groups[groups.length - 1];

    if (last?.year === year) {
      last.items.push(trip);
    } else {
      groups.push({ items: [trip], year });
    }
  }

  return groups;
}

// FR 21: the trips split into In progress (highlighted), Upcoming and Past (a timeline by start year, newest first).
function useTripsViewModel() {
  const isFocused = useIsFocused();
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const ownersData = useOwners().data;
  const owners = useMemo(() => ownersData ?? [], [ownersData]);
  const today = localToday();
  const [tab, setTab] = useState<TripsTab>("upcoming");
  const [showCancelled, setShowCancelled] = useState(false);
  const [more, setMore] = useState<{ cursor: null | string; items: Trip[] }>();
  const [loadingMore, setLoadingMore] = useState(false);
  const group = tab === "past" ? TripGroup.PAST : TripGroup.CURRENT;
  const cancelled = tab === "past" && showCancelled;

  const query = useQuery<TripPage>({
    cacheKey: travelKeys.trips(group, "", cancelled),
    fetch: async () =>
      useCases.getTripsUseCase.execute({
        group,
        includeCancelled: cancelled,
        today,
      }),
  });
  // The counts of both tabs come with every page; the other tab keeps the last ones seen.
  const [counts, setCounts] = useState(query.data?.counts);

  useEffect(() => {
    setMore(undefined);
    if (query.data) {
      setCounts(query.data.counts);
    }
  }, [query.data]);

  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([travelKeys.all()]);
    }
  }, [isFocused]);

  const trips = useMemo(
    () =>
      [...(query.data?.items ?? []), ...(more?.items ?? [])].map(
        (trip) => new TripUIModel(trip, { languageTag, owners, today }),
      ),
    [query.data, more, languageTag, owners, today],
  );
  const nextCursor =
    more === undefined ? (query.data?.nextCursor ?? null) : more.cursor;

  async function onLoadMore() {
    if (!nextCursor || loadingMore) {
      return;
    }

    setLoadingMore(true);

    try {
      const page = await useCases.getTripsUseCase.execute({
        cursor: nextCursor,
        group,
        includeCancelled: cancelled,
        today,
      });

      setMore((current) => ({
        cursor: page.nextCursor,
        items: [...(current?.items ?? []), ...page.items],
      }));
    } finally {
      setLoadingMore(false);
    }
  }

  const isEmpty =
    !!counts &&
    counts.inProgress + counts.upcoming + counts.past + counts.cancelled === 0;

  return {
    canLoadMore: !!nextCursor,
    counts: counts ?? { cancelled: 0, inProgress: 0, past: 0, upcoming: 0 },
    errorKey:
      query.error && !query.data ? ("travel.list.error" as const) : undefined,
    inProgress: trips.filter((trip) => trip.status === TripStatus.IN_PROGRESS),
    isEmpty,
    isLoading: query.isFetching && !query.data,
    isLoadingMore: loadingMore,
    onLoadMore,
    onNewPress: () => openModal("travel_trip_form"),
    onRetry: async () => query.refetch(),
    onShowCancelledChange: (value: boolean) => setShowCancelled(value),
    onTabChange: (value: string) => setTab(value as TripsTab),
    onTripPress: (id: string) => router.push(`/travel/trip/${id}` as never),
    pastGroups: groupByYear(
      trips.filter(
        (trip) =>
          trip.status === TripStatus.DONE ||
          trip.status === TripStatus.CANCELLED,
      ),
    ),
    showCancelled,
    showOwnerChip: owners.length > 1,
    tab,
    upcoming: trips.filter((trip) => trip.status === TripStatus.PLANNING),
  };
}
