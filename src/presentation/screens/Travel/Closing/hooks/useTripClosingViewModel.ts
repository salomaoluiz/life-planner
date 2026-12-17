import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripClosing } from "@domain/entities/travel/TripClosingEntities";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { formatRange, localToday } from "@screens/Travel/models/tripDates";

export type TripClosingVM = ReturnType<typeof useTripClosingViewModel>;

export default useTripClosingViewModel;

// Spec 163 FR 3, 16-19: every shortcut opens the screen or modal that already exists; "Complete trip" asks first when
// something is pending and never blocks.
function useTripClosingViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [confirming, setConfirming] = useState(false);

  const query = useQuery<TripClosing>({
    cacheKey: travelKeys.closing(id),
    fetch: async () => useCases.getClosingUseCase.execute({ id, today }),
  });
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const complete = useMutation({
    cacheKey: [useCases.updateTripUseCase.uniqueName, "closing"],
    fetch: useCases.updateTripUseCase.execute,
  });
  const keep = useMutation({
    cacheKey: [useCases.setLeftoverKeptUseCase.uniqueName],
    fetch: useCases.setLeftoverKeptUseCase.execute,
  });
  const closing = query.data;
  const trip = tripQuery.data;
  const canWrite = !!closing && !closing.readOnly && !!trip && !trip.readOnly;
  const isDone = trip?.status === TripStatus.DONE;

  useEffect(() => {
    if (complete.status === "success" || keep.status === "success") {
      void invalidateTravel();
    }
  }, [complete.status, keep.status]);

  function doComplete() {
    setConfirming(false);
    complete.mutate({ id, status: TripStatus.DONE, today });
  }

  return {
    backDays:
      trip && trip.endDate && today > trip.endDate
        ? Math.round(
            (Date.parse(today) - Date.parse(trip.endDate)) / (24 * 60 * 60_000),
          )
        : 0,
    canComplete: canWrite && !isDone,
    closing,
    confirming,
    dateLine: trip ? formatRange(trip, languageTag, today) : "",
    errorKey:
      query.error && !closing ? ("travel.closing.error" as const) : undefined,
    id,
    isCompleting: complete.status === "pending",
    isDone,
    isLoading: query.isFetching && !closing,
    languageTag,
    onBack: () =>
      router.replace({
        params: { id },
        pathname: "/travel/trip/[id]",
      } as never),
    onCheck: (key: string) => openModal("travel_invoice_check", { id, key }),
    onComplete: () => {
      if (closing && closing.pendingTotal > 0) {
        setConfirming(true);

        return;
      }
      doComplete();
    },
    onCompleteCancel: () => setConfirming(false),
    onCompleteConfirm: doComplete,
    onExchangeBack: (accountId: string) =>
      openModal("travel_currency", {
        accountId,
        id,
        mode: "exchange",
        ownerId: trip?.owner.id ?? "",
      }),
    onKeep: (accountId: string, kept: boolean) =>
      keep.mutate({ accountId, id, kept, today }),
    onMarkPaid: () => router.push(`/travel/trip/${id}` as never),
    onReport: () =>
      router.push({
        params: { id },
        pathname: "/travel/trip/[id]/report",
      } as never),
    onRetry: async () => query.refetch(),
    onSeeBookings: () => router.push(`/travel/trip/${id}/bookings` as never),
    onSeeSettle: () =>
      router.push(`/travel/trip/${id}/split?tab=settlements` as never),
    trip,
  };
}
