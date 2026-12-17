import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Platform } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { ConnectivityError } from "@domain/entities/errors";
import { TripBookingsPage } from "@domain/entities/travel/TripBookingEntities";
import {
  CalendarLocale,
  TripCalendarState,
} from "@domain/entities/travel/TripCalendarEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { Itinerary } from "@domain/entities/travel/TripItineraryEntities";
import { copyText } from "@infrastructure/clipboard";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { saveIcsFile } from "@infrastructure/fileSave";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  buildCalendarUrls,
  countCalendarEvents,
  formatAgo,
} from "@screens/Travel/models/calendarModel";
import { formatRange, localToday } from "@screens/Travel/models/tripDates";

export type CalendarVM = ReturnType<typeof useCalendarViewModel>;

export default useCalendarViewModel;

type Confirming = "rotate" | "stop";

// Spec 153 FR 20: the link of the user on the trip (create, subscribe, copy, regenerate, stop), the two options that
// shape it and the one-off download. The options of a trip with a link are saved at once (the URL does not change).
function useCalendarViewModel() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const locale: CalendarLocale = languageTag === "en-US" ? "en-US" : "pt-BR";
  const today = localToday();
  const [options, setOptions] = useState<{
    itinerary?: boolean;
    trip?: boolean;
  }>({});
  const [confirming, setConfirming] = useState<Confirming>();
  const [copied, setCopied] = useState(false);
  const [rotated, setRotated] = useState(false);
  const [noHandler, setNoHandler] = useState(false);

  const stateQuery = useQuery<TripCalendarState>({
    cacheKey: travelKeys.calendar(tripId),
    fetch: async () => useCases.getTripCalendarFeedUseCase.execute(tripId),
  });
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const bookingsQuery = useQuery<TripBookingsPage>({
    cacheKey: travelKeys.bookings(tripId, "", ""),
    fetch: async () =>
      useCases.getTripBookingsUseCase.execute({ id: tripId, today }),
  });
  const itineraryQuery = useQuery<Itinerary>({
    cacheKey: travelKeys.itinerary(tripId),
    fetch: async () =>
      useCases.getItineraryUseCase.execute({ id: tripId, today }),
  });
  const create = useMutation({
    cacheKey: [useCases.createTripCalendarFeedUseCase.uniqueName],
    fetch: useCases.createTripCalendarFeedUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updateTripCalendarFeedUseCase.uniqueName],
    fetch: useCases.updateTripCalendarFeedUseCase.execute,
  });
  const rotate = useMutation({
    cacheKey: [useCases.rotateTripCalendarFeedUseCase.uniqueName],
    fetch: useCases.rotateTripCalendarFeedUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteTripCalendarFeedUseCase.uniqueName],
    fetch: useCases.deleteTripCalendarFeedUseCase.execute,
  });
  const download = useMutation({
    cacheKey: [useCases.downloadTripCalendarUseCase.uniqueName],
    fetch: useCases.downloadTripCalendarUseCase.execute,
  });

  const state = stateQuery.data;
  const feed = state?.feed ?? null;
  const trip = tripQuery.data;
  const includeItinerary = options.itinerary ?? feed?.includeItinerary ?? true;
  const includeTrip = options.trip ?? feed?.includeTrip ?? true;

  useEffect(() => {
    if (
      create.status === "success" ||
      update.status === "success" ||
      remove.status === "success"
    ) {
      void invalidateTravel();
    }
  }, [create.status, update.status, remove.status]);

  useEffect(() => {
    if (rotate.status === "success") {
      setRotated(true);
      void invalidateTravel();
    }
  }, [rotate.status]);

  useEffect(() => {
    if (download.status === "success" && download.data) {
      void saveIcsFile({
        name: download.data.filename,
        text: download.data.text,
      });
    }
  }, [download.status]);

  // Direct read is inlined by Expo at build time; the alias keeps it readable at runtime (tests).
  const envs = process.env;
  const apiBase =
    process.env.EXPO_PUBLIC_API_URL ?? envs.EXPO_PUBLIC_API_URL ?? "";
  const urls = feed ? buildCalendarUrls(apiBase, feed.path) : undefined;
  const plannedTrip =
    trip && trip.startDate && trip.endDate
      ? { ...trip, endDate: trip.endDate, startDate: trip.startDate }
      : undefined;
  const count =
    plannedTrip && bookingsQuery.data && itineraryQuery.data
      ? countCalendarEvents({
          bookings: bookingsQuery.data.items,
          days: itineraryQuery.data.days,
          includeItinerary,
          includeTrip,
          trip: plannedTrip,
        })
      : (state?.eventCount ?? 0);
  const now = new Date();

  function save(next: { includeItinerary?: boolean; includeTrip?: boolean }) {
    if (feed) {
      update.mutate({ ...next, tripId });
    }
  }

  async function openUrl(url: string) {
    try {
      await Linking.openURL(url);
    } catch {
      setNoHandler(true);
    }
  }

  return {
    bookingCount: bookingsQuery.data?.totals.count ?? 0,
    confirming,
    copied,
    count,
    createdOn: feed
      ? new Date(feed.createdAt).toLocaleDateString(languageTag)
      : undefined,
    downloading: download.status === "pending",
    failed: [
      create.error,
      update.error,
      rotate.error,
      remove.error,
      download.error,
    ].some((error) => error !== null),
    feed,
    googleEnabled: state?.subscribeTargets.google === true,
    includeItinerary,
    includeTrip,
    isCreating: create.status === "pending",
    isLoading: stateQuery.isFetching && !state,
    isOffline: stateQuery.error instanceof ConnectivityError,
    isRotating: rotate.status === "pending",
    isStopping: remove.status === "pending",
    languageTag,
    lastReadAgo: feed?.lastFetchedAt
      ? formatAgo(feed.lastFetchedAt, now, languageTag)
      : undefined,
    loadFailed: !!stateQuery.error && !state,
    noHandler,
    onClose: closeModal,
    onConfirmCancel: () => setConfirming(undefined),
    onConfirmRotate: () => {
      setConfirming(undefined);
      setRotated(false);
      rotate.mutate(tripId);
    },
    onConfirmStop: () => {
      setConfirming(undefined);
      remove.mutate(tripId);
    },
    onCopied: () => setCopied(false),
    onCopy: async () => {
      if (urls) {
        await copyText(urls.https);
        setCopied(true);
      }
    },
    onCreate: () =>
      create.mutate({ includeItinerary, includeTrip, locale, tripId }),
    onDownload: () =>
      download.mutate({ includeItinerary, includeTrip, locale, tripId }),
    onGoogle: () => urls && void openUrl(urls.google),
    onItinerary: (value: boolean) => {
      setOptions((current) => ({ ...current, itinerary: value }));
      save({ includeItinerary: value });
    },
    onRetry: () => void stateQuery.refetch(),
    onRotateRequest: () => setConfirming("rotate"),
    onStopRequest: () => setConfirming("stop"),
    onSubscribe: () => urls && void openUrl(urls.webcal),
    onTrip: (value: boolean) => {
      setOptions((current) => ({ ...current, trip: value }));
      save({ includeTrip: value });
    },
    platform: Platform.OS,
    range: trip ? formatRange(trip, languageTag, today) : "",
    rotated,
    subtitle: trip ? trip.name : "",
    trip,
    urls,
  };
}
