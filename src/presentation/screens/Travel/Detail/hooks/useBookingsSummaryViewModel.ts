import { router } from "expo-router";
import { useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  TripBooking,
  TripBookingsPage,
} from "@domain/entities/travel/TripBookingEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { copyText } from "@infrastructure/clipboard";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { localToday } from "@screens/Travel/models/tripDates";

export type BookingsSummaryVM = ReturnType<typeof useBookingsSummaryViewModel>;

export default useBookingsSummaryViewModel;

// Spec 151 FR 20: ONE `summary` read feeds the "Bookings" section (counts, Left to pay and up to 3 cards chosen by the
// API from the trip status).
function useBookingsSummaryViewModel(trip: Trip, canWrite: boolean) {
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [copied, setCopied] = useState(false);
  const query = useQuery<TripBookingsPage>({
    cacheKey: travelKeys.bookings(trip.id, "", "", true),
    fetch: async () =>
      useCases.getTripBookingsUseCase.execute({
        id: trip.id,
        summary: true,
        today,
      }),
  });
  const page = query.data;

  return {
    canWrite: canWrite && !!page?.canWrite,
    copied,
    errorKey:
      query.error && !page ? ("travel.bookings.error" as const) : undefined,
    isLoading: query.isFetching && !page,
    languageTag,
    onAdd: () => openModal("travel_booking_form", { tripId: trip.id }),
    onCopied: () => setCopied(false),
    onCopy: async (booking: TripBooking) => {
      if (booking.confirmationCode) {
        await copyText(booking.confirmationCode);
        setCopied(true);
      }
    },
    onOpen: (booking: TripBooking) =>
      openModal("travel_booking", { bookingId: booking.id, tripId: trip.id }),
    onRetry: async () => query.refetch(),
    onSeeAll: () =>
      router.push({
        params: { id: trip.id },
        pathname: "/travel/trip/[id]/bookings",
      } as never),
    preview: page?.preview ?? [],
    totals: page?.totals,
  };
}
