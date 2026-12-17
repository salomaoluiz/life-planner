import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { formatWholeReais } from "@screens/Travel/models/ideaModel";
import {
  ideaPlanPrefill,
  planDatesProblem,
  planDurationDays,
} from "@screens/Travel/models/planModel";
import { localToday } from "@screens/Travel/models/tripDates";
import { toIsoDay } from "@screens/Travel/models/tripForm";

export type TripPlanVM = ReturnType<typeof useTripPlanViewModel>;

export default useTripPlanViewModel;

// Spec 164 FR 14: "Plan this trip" asks for the dates (prefilled from the idea's when and duration) and turns the idea
// into a PLANNING trip with the same id; nothing else is created.
function useTripPlanViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [startDate, setStartDate] = useState<string>();
  const [endDate, setEndDate] = useState<string>();
  const [loaded, setLoaded] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const save = useMutation({
    cacheKey: [useCases.updateTripUseCase.uniqueName],
    fetch: useCases.updateTripUseCase.execute,
  });

  const trip = tripQuery.data;
  const prefill = useMemo(
    () => ideaPlanPrefill(trip?.idea, languageTag),
    [languageTag, trip?.idea],
  );

  useEffect(() => {
    if (!trip || loaded) {
      return;
    }

    setLoaded(true);
    if (prefill) {
      setStartDate(prefill.startDate);
      setEndDate(prefill.endDate);
    }
  }, [loaded, prefill, trip]);

  useEffect(() => {
    if (save.status === "success") {
      void invalidateTravel();
      // Close the catch-all modal first, then open the detail on the next tick: navigating while `(modals)` is
      // still focused would match the catch-all again and render "Unmatched Route".
      closeModal();
      setTimeout(() => {
        router.push({ params: { id }, pathname: "/travel/trip/[id]" } as never);
      }, 0);
    }
  }, [save.status]);

  const problem = planDatesProblem(startDate, endDate);
  const days = planDurationDays(startDate, endDate);
  let startErrorKey: TranslationKeys | undefined;
  let endErrorKey: TranslationKeys | undefined;

  if (attempted) {
    if (!startDate) {
      startErrorKey = "travel.idea.plan.datesRequired";
    }
    if (!endDate) {
      endErrorKey = "travel.idea.plan.datesRequired";
    } else if (problem === "invalid") {
      endErrorKey = "travel.errors.TRIP_DATES_INVALID";
    } else if (problem === "tooLong") {
      endErrorKey = "travel.errors.TRIP_TOO_LONG";
    }
  }

  const failure = save.error;
  let failureKey: TranslationKeys | undefined;

  if (failure) {
    failureKey =
      failure instanceof TripRefused
        ? (`travel.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.errors.generic";
  }

  return {
    days,
    destinationsCount: trip?.destinations.length ?? 0,
    endDate,
    endErrorKey,
    errorKey:
      tripQuery.error && !trip ? ("travel.detail.error" as const) : undefined,
    estimateText: trip?.estimate
      ? formatWholeReais(trip.estimate.total, languageTag)
      : undefined,
    failureKey,
    hasNotes: !!trip?.notes,
    isLoading: tripQuery.isFetching && !trip,
    isSaving: save.isFetching,
    onClose: closeModal,
    onConfirm: () => {
      setAttempted(true);
      if (problem || !trip || save.isFetching) {
        return;
      }
      save.mutate({
        endDate: endDate as string,
        id: trip.id,
        startDate: startDate as string,
        status: TripStatus.PLANNING,
        today,
      });
    },
    onEndChange: (date?: Date) => {
      if (date) {
        setEndDate(toIsoDay(date));
      }
    },
    onRetry: async () => tripQuery.refetch(),
    onStartChange: (date?: Date) => {
      if (!date) {
        return;
      }
      const day = toIsoDay(date);

      setStartDate(day);
      if (endDate && endDate < day) {
        setEndDate(day);
      }
    },
    placeCount: trip?.idea?.placeCount ?? 0,
    prefill,
    startDate,
    startErrorKey,
    travelersCount: trip?.travelers.length ?? 0,
    tripName: trip?.name ?? "",
  };
}
