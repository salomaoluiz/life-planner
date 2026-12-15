import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripWeather } from "@domain/entities/travel/TripWeatherEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 158 section 8: the weather is read once per trip (and per forced destination) and shared by the Weather section, the
// day panel, the itinerary and the packing hint; 30 minutes fresh, never persisted offline.
export const WEATHER_STALE_MS = 30 * 60 * 1000;

function useTripWeather(
  tripId: string,
  options: { destinationId?: string; enabled?: boolean } = {},
) {
  return useQuery<TripWeather>({
    cacheKey: travelKeys.weather(tripId, options.destinationId),
    enabled: options.enabled ?? true,
    fetch: async () =>
      useCases.getTripWeatherUseCase.execute({
        destinationId: options.destinationId,
        id: tripId,
      }),
    staleTime: WEATHER_STALE_MS,
  });
}

export default useTripWeather;
