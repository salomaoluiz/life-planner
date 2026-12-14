import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { ConnectivityError } from "@domain/entities/errors";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  TRAVEL_NOTICE_TYPES,
  TripNotices,
} from "@domain/entities/travel/TripNoticeEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { formatRange, localToday } from "@screens/Travel/models/tripDates";

export type NoticesVM = ReturnType<typeof useNoticesViewModel>;

export default useNoticesViewModel;

const NOTIFICATION_SETTINGS_PATH = "/notification-settings";

// Spec 157 FR 21 ("Web · Avisos desta viagem", "Celular · Avisos desta viagem"): the switch saves at once for the
// requester only; the list of the next timed reminders comes from the same pure plan the job uses.
function useNoticesViewModel() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const [receive, setReceive] = useState<boolean>();

  const noticesQuery = useQuery<TripNotices>({
    cacheKey: travelKeys.notices(tripId),
    fetch: async () => useCases.getTripNoticesUseCase.execute(tripId),
  });
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () =>
      useCases.getTripUseCase.execute({ id: tripId, today: localToday() }),
  });
  const mute = useMutation<{ id: string; muted: boolean }, TripNotices>({
    cacheKey: [useCases.setTripNoticesMutedUseCase.uniqueName],
    fetch: useCases.setTripNoticesMutedUseCase.execute,
  });

  useEffect(() => {
    if (mute.status === "success") {
      setReceive(undefined);
      void invalidateTravel();
    }
    if (mute.status === "error") {
      setReceive(undefined);
    }
  }, [mute.status]);

  const data = noticesQuery.data;
  const trip = tripQuery.data;
  const isReceiving = receive ?? (data ? !data.muted : true);

  return {
    failed: mute.error !== null,
    isLoading: noticesQuery.isFetching && !data,
    isOffline: noticesQuery.error instanceof ConnectivityError,
    isReceiving,
    languageTag,
    loadFailed: !!noticesQuery.error && !data,
    onClose: closeModal,
    onReceive: (value: boolean) => {
      setReceive(value);
      mute.mutate({ id: tripId, muted: !value });
    },
    onRetry: async () => noticesQuery.refetch(),
    onSettings: () => {
      closeModal();
      router.push(NOTIFICATION_SETTINGS_PATH as never);
    },
    range: trip ? formatRange(trip, languageTag, localToday()) : "",
    timeZone: data?.timeZone ?? "",
    trip,
    types: TRAVEL_NOTICE_TYPES.map((type) => ({
      enabled: data?.types[type] ?? true,
      type,
    })),
    upcoming: data?.upcoming ?? [],
  };
}
