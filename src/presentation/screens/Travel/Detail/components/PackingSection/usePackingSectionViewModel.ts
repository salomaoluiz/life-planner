import { router } from "expo-router";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { TripPacking } from "@domain/entities/travel/TripPackingEntities";
import { useQuery } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type PackingSectionVM = ReturnType<typeof usePackingSectionViewModel>;

export default usePackingSectionViewModel;

const MAX_CARDS = 4;

// Spec 156 FR 22: the counts and the first four category cards, from the `summary` read of the packing list (one
// grouped statement on the server, no items).
function usePackingSectionViewModel(trip: Trip, canWrite: boolean) {
  const { openModal } = useModalNavigation();
  const query = useQuery<TripPacking>({
    cacheKey: travelKeys.packing(trip.id, true),
    fetch: async () =>
      useCases.getTripPackingUseCase.execute({
        summary: true,
        tripId: trip.id,
      }),
  });
  const packing = query.data;
  const categories = packing?.categories ?? [];
  const counts = packing?.counts ?? { packed: 0, toBuy: 0, total: 0 };

  return {
    canWrite: canWrite && !!packing?.canWrite,
    cards: categories.slice(0, MAX_CARDS),
    counts,
    errorKey:
      query.error && !packing ? ("travel.packing.error" as const) : undefined,
    isEmpty: !!packing && counts.total === 0,
    isLoading: query.isFetching && !packing,
    more: Math.max(0, categories.length - MAX_CARDS),
    onAdd: () => openModal("travel_packing_item", { tripId: trip.id }),
    onApply: () => openModal("travel_packing_apply", { tripId: trip.id }),
    onOpen: () =>
      router.push({
        params: { id: trip.id },
        pathname: "/travel/trip/[id]/packing",
      } as never),
    onRetry: async () => query.refetch(),
  };
}
