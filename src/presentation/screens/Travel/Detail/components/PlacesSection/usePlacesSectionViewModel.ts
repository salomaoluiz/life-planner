import { router } from "expo-router";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { TripPlacesPage } from "@domain/entities/travel/TripPlaceEntities";
import { useQuery } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { categoryOf } from "@screens/Travel/models/placeModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type PlacesSectionVM = ReturnType<typeof usePlacesSectionViewModel>;

export default usePlacesSectionViewModel;

// Spec 149 FR 14: the first five places (not visited first, then priority, then name) and the counts, from the
// `summary` variant of the places read.
function usePlacesSectionViewModel(trip: Trip, canWrite: boolean) {
  const { openModal } = useModalNavigation();
  const today = localToday();
  const query = useQuery<TripPlacesPage>({
    cacheKey: travelKeys.places(trip.id, true),
    fetch: async () =>
      useCases.getTripPlacesUseCase.execute({
        id: trip.id,
        summary: true,
        today,
      }),
  });
  const page = query.data;

  return {
    canWrite: canWrite && !!page?.canWrite,
    counts: page?.counts ?? { must: 0, total: 0, visited: 0 },
    errorKey:
      query.error && !page ? ("travel.places.error" as const) : undefined,
    isEmpty: !!page && page.counts.total === 0,
    isLoading: query.isFetching && !page,
    onAdd: () => openModal("travel_place_form", { tripId: trip.id }),
    onRetry: async () => query.refetch(),
    onSeeAll: () =>
      router.push({
        params: { id: trip.id },
        pathname: "/travel/trip/[id]/places",
      } as never),
    rows: (page?.items ?? []).map((place) => ({
      category: categoryOf(place, page?.categories ?? []),
      destination: trip.destinations.find(
        (item) => item.id === place.destinationId,
      )?.name,
      place,
    })),
  };
}
