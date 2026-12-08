import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { Itinerary } from "@domain/entities/travel/TripItineraryEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { AUTO_CITY, dayHeading } from "@screens/Travel/models/itineraryModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type ItineraryDayVM = ReturnType<typeof useItineraryDayViewModel>;

export default useItineraryDayViewModel;

// Spec 150 FR 2: the city is one of the destinations of the trip or "By the places of the day" (the default); both
// empty removes the settings of the day.
function useItineraryDayViewModel() {
  const { date, tripId } = useLocalSearchParams<{
    date: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [ready, setReady] = useState(false);
  const [cityId, setCityId] = useState(AUTO_CITY);
  const [title, setTitle] = useState("");

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const pageQuery = useQuery<Itinerary>({
    cacheKey: travelKeys.itinerary(tripId),
    fetch: async () =>
      useCases.getItineraryUseCase.execute({ id: tripId, today }),
  });
  const save = useMutation({
    cacheKey: [useCases.setItineraryDayUseCase.uniqueName],
    fetch: useCases.setItineraryDayUseCase.execute,
  });
  const day = pageQuery.data?.days.find((entry) => entry.date === date);

  useEffect(() => {
    if (ready || !day) {
      return;
    }

    setCityId(day.destinationId ?? AUTO_CITY);
    setTitle(day.title ?? "");
    setReady(true);
  }, [ready, day]);

  useEffect(() => {
    if (save.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [save.status]);

  return {
    cityId,
    destinations: tripQuery.data?.destinations ?? [],
    failed: save.status === "error",
    heading: dayHeading(date, languageTag, today),
    isLoading: !ready,
    isSaving: save.status === "pending",
    number: day?.number ?? 0,
    onCityChange: setCityId,
    onClose: closeModal,
    onSave: () =>
      save.mutate({
        date,
        destinationId: cityId === AUTO_CITY ? null : cityId,
        title: title.trim() || null,
        tripId,
      }),
    onTitleChange: setTitle,
    title,
  };
}
