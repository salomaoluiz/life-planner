import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripSplit } from "@domain/entities/travel/TripSplitEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 159: the split of a trip, ONE read shared by the detail section, the split screen and the modals (every split
// write refetches the travel root, so the key follows).
function useTripSplit(tripId: string) {
  return useQuery<TripSplit>({
    cacheKey: travelKeys.split(tripId),
    fetch: async () => useCases.getTripSplitUseCase.execute({ id: tripId }),
  });
}

export default useTripSplit;
