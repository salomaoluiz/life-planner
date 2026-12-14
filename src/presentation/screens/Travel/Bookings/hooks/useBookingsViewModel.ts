import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  BookingKind,
  BookingStatus,
  TripBooking,
  TripBookingsPage,
} from "@domain/entities/travel/TripBookingEntities";
import { TripCalendarState } from "@domain/entities/travel/TripCalendarEntities";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { copyText } from "@infrastructure/clipboard";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { groupByDate } from "@screens/Travel/models/bookingModel";
import { formatAgo } from "@screens/Travel/models/calendarModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type BookingsVM = ReturnType<typeof useBookingsViewModel>;

export default useBookingsViewModel;

function isKind(value?: string): value is BookingKind {
  return !!value && value in BookingKind;
}
function isStatus(value?: string): value is BookingStatus {
  return !!value && value in BookingStatus;
}

// Spec 151 FR 21: ONE read of the bookings of the trip (the filters are in the URL and cut `items`, the totals always
// cover the whole trip); "To book" first while the trip is being planned.
function useBookingsViewModel() {
  const params = useLocalSearchParams<{
    bookingId?: string;
    id: string;
    kind?: string;
    status?: string;
  }>();
  const { id } = params;
  const kind = isKind(params.kind) ? params.kind : undefined;
  const status = isStatus(params.status) ? params.status : undefined;
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [copied, setCopied] = useState(false);
  const openedFromNotice = useRef(false);

  // Spec 157 FR 22: a booking notice opens the booking detail (`?bookingId=`), once.
  useEffect(() => {
    if (params.bookingId && !openedFromNotice.current) {
      openedFromNotice.current = true;
      openModal("travel_booking", { bookingId: params.bookingId, tripId: id });
    }
  }, [id, openModal, params.bookingId]);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const query = useQuery<TripBookingsPage>({
    cacheKey: travelKeys.bookings(id, kind ?? "", status ?? ""),
    fetch: async () =>
      useCases.getTripBookingsUseCase.execute({ id, kind, status, today }),
  });
  // Spec 153 FR 18: "In your calendar · read {{ago}}" when the user has a link that a calendar already read.
  const calendar = useQuery<TripCalendarState>({
    cacheKey: travelKeys.calendar(id),
    fetch: async () => useCases.getTripCalendarFeedUseCase.execute(id),
  });
  const trip = tripQuery.data;
  const page = query.data;
  const items = useMemo(() => page?.items ?? [], [page]);
  const filtered = !!kind || !!status;
  const toBook = useMemo(
    () =>
      filtered
        ? []
        : items.filter((item) => item.status === BookingStatus.TO_BOOK),
    [items, filtered],
  );
  const rest = useMemo(
    () =>
      filtered
        ? items
        : items.filter((item) => item.status !== BookingStatus.TO_BOOK),
    [items, filtered],
  );
  const groups = useMemo(
    () => groupByDate(rest, trip?.startDate ?? "", trip?.endDate ?? ""),
    [rest, trip],
  );
  const offset = toBook.length;

  function setFilter(next: { kind?: string; status?: string }) {
    router.setParams({
      kind: next.kind ?? "",
      status: next.status ?? "",
    } as never);
  }

  return {
    calendarReadAgo: calendar.data?.feed?.lastFetchedAt
      ? formatAgo(calendar.data.feed.lastFetchedAt, new Date(), languageTag)
      : undefined,
    canWrite: page?.canWrite !== false && trip?.readOnly !== true,
    copied,
    errorKey:
      query.error && !page ? ("travel.bookings.error" as const) : undefined,
    filtered,
    groups,
    hasBookings: (page?.totals.count ?? 0) > 0,
    id,
    isLoading: query.isFetching && !page,
    kind,
    languageTag,
    offset,
    onAdd: () => openModal("travel_booking_form", { tripId: id }),
    onBack: () =>
      router.replace({
        params: { id },
        pathname: "/travel/trip/[id]",
      } as never),
    onCalendar: () => openModal("travel_calendar", { tripId: id }),
    onCopied: () => setCopied(false),
    onCopy: async (booking: TripBooking) => {
      if (booking.confirmationCode) {
        await copyText(booking.confirmationCode);
        setCopied(true);
      }
    },
    onKind: (value?: BookingKind) => setFilter({ kind: value, status }),
    onOpen: (booking: TripBooking) =>
      openModal("travel_booking", { bookingId: booking.id, tripId: id }),
    onRetry: () => void query.refetch(),
    onStatus: (value?: BookingStatus) => setFilter({ kind, status: value }),
    showToBook:
      toBook.length > 0 &&
      (trip?.status === TripStatus.PLANNING || toBook.length > 0),
    status,
    toBook,
    today,
    totals: page?.totals ?? {
      approx: false,
      count: 0,
      leftToPayBrl: 0,
      paidBrl: 0,
      payAtProperty: 0,
      toBook: 0,
      totalBrl: 0,
    },
    trip,
  };
}
