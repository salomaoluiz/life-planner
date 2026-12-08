import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Linking } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  Itinerary,
  ItineraryDay,
  ItineraryItem,
  ItineraryItemKind,
  ItineraryPlace,
} from "@domain/entities/travel/TripItineraryEntities";
import { copyText } from "@infrastructure/clipboard";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { countryName } from "@screens/Travel/models/countries";
import {
  buildDayRouteUrl,
  cityLabel,
  dayHeading,
  defaultTargetDay,
  groupToSchedule,
  moveWithin,
  weekdayShort,
} from "@screens/Travel/models/itineraryModel";
import { buildMapsUrl } from "@screens/Travel/models/placeModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type ItineraryVM = ReturnType<typeof useItineraryViewModel>;

export default useItineraryViewModel;

// Spec 150 FR 9 to 21: ONE read of the itinerary (days, places, lookups); the labels, the route and the to-schedule
// groups are computed here. A write refetches the whole travel root.
function useItineraryViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [target, setTarget] = useState<string>();
  const [tab, setTab] = useState<string>();
  const [menu, setMenu] = useState<string>();
  const [copied, setCopied] = useState(false);
  const [routeCut, setRouteCut] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const query = useQuery<Itinerary>({
    cacheKey: travelKeys.itinerary(id),
    fetch: async () => useCases.getItineraryUseCase.execute({ id, today }),
  });
  const schedule = useMutation({
    cacheKey: [useCases.createItineraryItemUseCase.uniqueName],
    fetch: useCases.createItineraryItemUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteItineraryItemUseCase.uniqueName],
    fetch: useCases.deleteItineraryItemUseCase.execute,
  });
  const reorder = useMutation({
    cacheKey: [useCases.reorderItineraryDayUseCase.uniqueName],
    fetch: useCases.reorderItineraryDayUseCase.execute,
  });

  useEffect(() => {
    if (
      schedule.status === "success" ||
      remove.status === "success" ||
      reorder.status === "success" ||
      reorder.status === "error"
    ) {
      void invalidateTravel();
    }
  }, [schedule.status, remove.status, reorder.status]);

  const trip = tripQuery.data;
  const page = query.data;
  const destinations = useMemo(() => trip?.destinations ?? [], [trip]);
  const places = useMemo(() => page?.places ?? [], [page]);
  const days = useMemo(() => page?.days ?? [], [page]);
  const effectiveTarget = target ?? defaultTargetDay(days, today);

  function placeOf(item: ItineraryItem): ItineraryPlace | undefined {
    return places.find((place) => place.id === item.placeId);
  }

  function destinationOf(place?: ItineraryPlace) {
    return destinations.find((item) => item.id === place?.destinationId);
  }

  function openMaps(place: ItineraryPlace) {
    const destination = destinationOf(place);

    void Linking.openURL(
      buildMapsUrl(place, {
        country: destination
          ? countryName(destination.countryCode, languageTag)
          : undefined,
        destination: destination?.name,
      }),
    );
  }

  const rows = days.map((day) => {
    const route = buildDayRouteUrl(
      day.items.flatMap((item) => {
        const place = placeOf(item);

        if (!place) {
          return [];
        }

        const destination = destinationOf(place);

        return [
          {
            country: destination
              ? countryName(destination.countryCode, languageTag)
              : undefined,
            destination: destination?.name,
            place,
          },
        ];
      }),
    );

    return {
      city: cityLabel(day, places, destinations),
      day,
      heading: dayHeading(day.date, languageTag, today),
      isToday: day.date === today,
      items: day.items.map((item) => ({
        booking: page?.bookings.find((entry) => entry.id === item.bookingId),
        category: page?.categories.find(
          (entry) => entry.id === placeOf(item)?.categoryId,
        ),
        isPlace: item.kind === ItineraryItemKind.PLACE,
        item,
        place: placeOf(item),
      })),
      route,
      weekday: weekdayShort(day.date, languageTag),
    };
  });
  const tabKey = tab ?? effectiveTarget ?? days[0]?.date;
  const isEmpty =
    !!page &&
    page.counts.items === 0 &&
    page.counts.outside === 0 &&
    places.length === 0;

  function onMove(day: ItineraryDay, item: ItineraryItem, direction: -1 | 1) {
    setMenu(undefined);
    reorder.mutate({
      date: day.date,
      itemIds: moveWithin(
        day.items.map((entry) => entry.id),
        item.id,
        direction,
      ),
      tripId: id,
    });
  }

  return {
    canWrite: !!page?.canWrite && !trip?.readOnly,
    categories: page?.categories ?? [],
    copied,
    counts: page?.counts ?? {
      days: 0,
      items: 0,
      outside: 0,
      planned: 0,
      toSchedule: 0,
    },
    destinations,
    effectiveTarget,
    errorKey:
      query.error && !page ? ("travel.itinerary.error" as const) : undefined,
    groups: groupToSchedule(places, page?.toSchedule ?? [], destinations),
    id,
    isEmpty,
    isLoading: query.isFetching && !page,
    isMutating:
      schedule.status === "pending" ||
      remove.status === "pending" ||
      reorder.status === "pending",
    languageTag,
    menu,
    onAddItem: (date?: string) =>
      openModal("travel_itinerary_item", { day: date, tripId: id }),
    onAddPlaces: () =>
      router.push({
        params: { id },
        pathname: "/travel/trip/[id]/places",
      } as never),
    onBack: () =>
      router.replace({
        params: { id },
        pathname: "/travel/trip/[id]",
      } as never),
    onCopied: () => setCopied(false),
    onCopy: async (code: string) => {
      await copyText(code);
      setCopied(true);
    },
    onEdit: (item: ItineraryItem) => {
      setMenu(undefined);
      openModal("travel_itinerary_item", { itemId: item.id, tripId: id });
    },
    onEditDay: (date: string) =>
      openModal("travel_itinerary_day", { date, tripId: id }),
    onMaps: (place: ItineraryPlace) => {
      setMenu(undefined);
      openMaps(place);
    },
    onMenu: setMenu,
    onMoveDay: (item: ItineraryItem) => {
      setMenu(undefined);
      openModal("travel_day_picker", { itemId: item.id, tripId: id });
    },
    onMoveDown: (day: ItineraryDay, item: ItineraryItem) =>
      onMove(day, item, 1),
    onMoveUp: (day: ItineraryDay, item: ItineraryItem) => onMove(day, item, -1),
    onOpenBooking: (bookingId: string) => {
      setMenu(undefined);
      openModal("travel_booking", { bookingId, tripId: id });
    },
    onPlaces: () =>
      router.push({
        params: { id },
        pathname: "/travel/trip/[id]/places",
      } as never),
    onRemove: (item: ItineraryItem) => {
      setMenu(undefined);
      remove.mutate(item.id);
    },
    onRetry: async () => query.refetch(),
    onRoute: (url: string, truncated: boolean) => {
      setRouteCut(truncated);
      void Linking.openURL(url);
    },
    onSchedule: (place: ItineraryPlace) => {
      if (effectiveTarget) {
        schedule.mutate({
          day: effectiveTarget,
          kind: ItineraryItemKind.PLACE,
          placeId: place.id,
          tripId: id,
        });
      }
    },
    onScheduleOn: (place: ItineraryPlace) =>
      openModal("travel_day_picker", { placeId: place.id, tripId: id }),
    onTab: setTab,
    onTarget: setTarget,
    onVisit: (item: ItineraryItem, day: ItineraryDay) =>
      item.placeId
        ? openModal("travel_place_visit", {
            date: day.date,
            placeId: item.placeId,
            tripId: id,
          })
        : undefined,
    outside: (page?.outside ?? []).map((group) => ({
      ...group,
      heading: dayHeading(group.date, languageTag, today),
      items: group.items.map((item) => ({ item, place: placeOf(item) })),
    })),
    routeCut,
    rows,
    tabKey,
    today,
    trip,
  };
}
