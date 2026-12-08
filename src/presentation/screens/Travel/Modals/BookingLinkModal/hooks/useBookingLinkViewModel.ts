import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  BookingCandidate,
  BookingCandidatesPage,
} from "@domain/entities/travel/TripBookingEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

export type BookingLinkVM = ReturnType<typeof useBookingLinkViewModel>;

export default useBookingLinkViewModel;

const KNOWN = new Set([
  "BOOKING_LINK_CONFLICT",
  "BOOKING_LINK_LIMIT",
  "BOOKING_LINK_NOT_ALLOWED",
]);

function keyOf(item: BookingCandidate): string {
  return `${item.groupType}:${item.groupId}`;
}

// Spec 151 FR 16: one list (the trip groups without booking first, "In the trip"), search, multi-select and "Link N";
// one request links them all, all or nothing.
function useBookingLinkViewModel() {
  const { bookingId, tripId } = useLocalSearchParams<{
    bookingId: string;
    tripId: string;
  }>();
  const { replaceModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const query = useQuery<BookingCandidatesPage>({
    cacheKey: travelKeys.bookingCandidates(bookingId, q, "ALL"),
    fetch: async () =>
      useCases.getBookingCandidatesUseCase.execute({
        id: bookingId,
        q: q || undefined,
        source: "ALL",
      }),
  });
  const link = useMutation({
    cacheKey: [useCases.linkBookingRowsUseCase.uniqueName],
    fetch: useCases.linkBookingRowsUseCase.execute,
  });

  function back() {
    replaceModal("travel_booking", { bookingId, tripId });
  }

  useEffect(() => {
    if (link.status === "success") {
      void invalidateTravel();
      back();
    }
  }, [link.status]);

  const items = query.data?.items ?? [];
  const failure = link.error;
  let failureKey: TranslationKeys | undefined;

  if (failure) {
    failureKey =
      failure instanceof TripRefused && KNOWN.has(failure.tripCode)
        ? (`travel.booking.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.booking.errors.generic";
  }

  return {
    failureKey,
    inTrip: items.filter((item) => item.inTrip),
    isLinking: link.status === "pending",
    isLoading: query.isFetching && !query.data,
    languageTag,
    loadFailed: !!query.error && !query.data,
    onBack: back,
    onConfirm: () =>
      link.mutate({
        id: bookingId,
        items: items
          .filter((item) => selected.includes(keyOf(item)))
          .map((item) => ({
            groupId: item.groupId,
            groupType: item.groupType,
          })),
      }),
    onQuery: setQ,
    onRetry: () => void query.refetch(),
    onToggle: (item: BookingCandidate) =>
      setSelected((current) =>
        current.includes(keyOf(item))
          ? current.filter((entry) => entry !== keyOf(item))
          : [...current, keyOf(item)],
      ),
    others: items.filter((item) => !item.inTrip),
    q,
    selected,
  };
}
