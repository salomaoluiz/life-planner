import { router } from "expo-router";
import { useState } from "react";
import { Linking } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { ItinerarySummary } from "@domain/entities/travel/TripItineraryEntities";
import { copyText } from "@infrastructure/clipboard";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { countryName } from "@screens/Travel/models/countries";
import {
  buildDayRouteUrl,
  cityLabel,
  dayHeading,
  timeLabel,
} from "@screens/Travel/models/itineraryModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type ItinerarySummaryVM = ReturnType<
  typeof useItinerarySummaryViewModel
>;

export default useItinerarySummaryViewModel;

// Spec 150 FR 20 and 23: ONE `summary` read of the itinerary feeds the "Itinerary" section and the "Itinerary today"
// block of the day panel (same cache key).
function useItinerarySummaryViewModel(trip: Trip, canWrite: boolean) {
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const query = useQuery<ItinerarySummary>({
    cacheKey: travelKeys.itinerary(trip.id, true),
    fetch: async () =>
      useCases.getItinerarySummaryUseCase.execute({ id: trip.id, today }),
  });
  const [copied, setCopied] = useState(false);
  const page = query.data;
  const places = page?.places ?? [];
  const bookings = page?.bookings ?? [];

  function stopsOf(items: { placeId?: string }[]) {
    return items.flatMap((item) => {
      const place = places.find((entry) => entry.id === item.placeId);

      if (!place) {
        return [];
      }

      const destination = trip.destinations.find(
        (entry) => entry.id === place.destinationId,
      );

      return [
        {
          country: destination
            ? countryName(destination.countryCode, languageTag)
            : undefined,
          destination: destination?.name,
          place,
        },
      ];
    });
  }

  const days = (page?.preview ?? []).map((day) => ({
    city: cityLabel(day, places, trip.destinations),
    day,
    heading: dayHeading(day.date, languageTag, today),
    isToday: day.date === today,
    items: day.items.map((item) => ({
      booking: bookings.find((entry) => entry.id === item.bookingId),
      item,
      name:
        places.find((place) => place.id === item.placeId)?.name ??
        item.title ??
        bookings.find((entry) => entry.id === item.bookingId)?.title ??
        "",
      place: places.find((place) => place.id === item.placeId),
      time: timeLabel(item),
    })),
    route: buildDayRouteUrl(stopsOf(day.items)),
  }));
  const todayRow = days.find((row) => row.isToday);

  return {
    canWrite: canWrite && !!page?.canWrite,
    copied,
    counts: page?.counts ?? {
      days: 0,
      items: 0,
      outside: 0,
      planned: 0,
      toSchedule: 0,
    },
    days,
    errorKey:
      query.error && !page ? ("travel.itinerary.error" as const) : undefined,
    isLoading: query.isFetching && !page,
    languageTag,
    nextBooking: page?.nextBooking
      ? {
          booking: bookings.find(
            (entry) => entry.id === page.nextBooking?.bookingId,
          ),
          ...page.nextBooking,
        }
      : undefined,
    onAdd: () => openModal("travel_itinerary_item", { tripId: trip.id }),
    onCopied: () => setCopied(false),
    onCopy: async (code: string) => {
      await copyText(code);
      setCopied(true);
    },
    onMaps: (placeId?: string) => {
      const row = todayRow?.items.find(
        (entry) => entry.item.placeId === placeId,
      );

      if (row?.place) {
        void Linking.openURL(
          row.place.mapsUrl ??
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(row.place.name)}`,
        );
      }
    },
    onOpenBooking: (bookingId: string) =>
      openModal("travel_booking", { bookingId, tripId: trip.id }),
    onPlan: () =>
      router.push({
        params: { id: trip.id },
        pathname: "/travel/trip/[id]/itinerary",
      } as never),
    onRetry: async () => query.refetch(),
    onRoute: (url: string) => void Linking.openURL(url),
    onSeeAll: () =>
      router.push({
        params: { id: trip.id },
        pathname: "/travel/trip/[id]/itinerary",
      } as never),
    onVisit: (placeId: string, date: string) =>
      openModal("travel_place_visit", { date, placeId, tripId: trip.id }),
    todayRow,
    tomorrowFirst: page?.tomorrowFirst,
  };
}
