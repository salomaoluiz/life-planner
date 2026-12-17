import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { TripPlacesPage } from "@domain/entities/travel/TripPlaceEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { defaultVisitDate } from "@screens/Travel/models/placeModel";
import { localToday, toPickerDate } from "@screens/Travel/models/tripDates";
import { toIsoDay } from "@screens/Travel/models/tripForm";

export type PlaceVisitVM = ReturnType<typeof usePlaceVisitViewModel>;

export type RecommendChoice = "no" | "none" | "yes";

export default usePlaceVisitViewModel;

// Spec 149 FR 13: the date (the trip's end date once it ended, else today), 1 to 5 stars (tap the chosen one again to
// clear) and "recommend" yes / no / no opinion.
function usePlaceVisitViewModel() {
  const { date, placeId, tripId } = useLocalSearchParams<{
    date?: string;
    placeId: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const today = localToday();
  const [day, setDay] = useState<string>();
  const [rating, setRating] = useState<number>();
  const [recommend, setRecommend] = useState<RecommendChoice>("none");

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const placesQuery = useQuery<TripPlacesPage>({
    cacheKey: travelKeys.places(tripId),
    fetch: async () =>
      useCases.getTripPlacesUseCase.execute({ id: tripId, today }),
  });
  const save = useMutation({
    cacheKey: [useCases.setPlaceVisitUseCase.uniqueName],
    fetch: useCases.setPlaceVisitUseCase.execute,
  });
  const place = placesQuery.data?.items.find((item) => item.id === placeId);
  const trip = tripQuery.data;

  useEffect(() => {
    if (save.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [save.status]);

  // Spec 150 FR 17: opened from the itinerary, the date proposed is the day of the item.
  const effectiveDay =
    day ??
    date ??
    (trip && trip.startDate && trip.endDate
      ? defaultVisitDate(
          { endDate: trip.endDate, startDate: trip.startDate },
          today,
        )
      : today);

  return {
    date: toPickerDate(effectiveDay),
    failed: save.status === "error",
    isSaving: save.status === "pending",
    name: place?.name ?? "",
    onClose: closeModal,
    onDateChange: (value?: Date) => value && setDay(toIsoDay(value)),
    onRatingPress: (value: number) =>
      setRating((current) => (current === value ? undefined : value)),
    onRecommendChange: (value: string) =>
      setRecommend(value as RecommendChoice),
    onSave: () =>
      save.mutate({
        id: placeId,
        rating: rating ?? null,
        recommend: recommend === "none" ? null : recommend === "yes",
        visitedOn: effectiveDay,
      }),
    rating,
    recommend,
  };
}
