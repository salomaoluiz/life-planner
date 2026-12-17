import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TravelMode } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";

const NO_TRIPS: TravelMode = {
  defaultTripId: null,
  trips: [],
  walletAccountIds: [],
};

// Spec 145 FR 4: the trips whose travel mode is on for the caller. The mode is a convenience of the finance forms: a
// failed read (or an API without it) simply reads as "off" instead of breaking the screen it decorates.
function useTravelMode(enabled = true) {
  return useQuery<TravelMode>({
    cacheKey: travelKeys.travelMode(),
    enabled,
    fetch: async () => {
      try {
        const mode = await useCases.getTravelModeUseCase.execute();

        // Spec 164 FR 23: an idea has no dates; never offer it as a travel-mode trip.
        const trips = mode.trips.filter(
          (trip) => !!trip.startDate && !!trip.endDate,
        );

        return trips.length === mode.trips.length ? mode : { ...mode, trips };
      } catch {
        return NO_TRIPS;
      }
    },
  });
}

export default useTravelMode;
export { NO_TRIPS };
