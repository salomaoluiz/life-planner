import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  CityCandidates,
  WeatherDestination,
} from "@domain/entities/travel/TripWeatherEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useDebouncedValue from "@screens/Investment/FixedIncome/hooks/useDebouncedValue";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { localToday } from "@screens/Travel/models/tripDates";

export type DestinationCityVM = ReturnType<typeof useDestinationCityViewModel>;

export default useDestinationCityViewModel;

// Spec 158 FR 6: up to 5 cities of the destination's country for the search text (the destination name by default);
// "Use this city" stores the choice as MANUAL, the destination name never changes.
function useDestinationCityViewModel() {
  const { destinationId, tripId } = useLocalSearchParams<{
    destinationId: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState<number>();
  const q = useDebouncedValue(text.trim());
  const search = q.length >= 2 ? q : undefined;
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () =>
      useCases.getTripUseCase.execute({ id: tripId, today: localToday() }),
  });
  const candidates = useQuery<CityCandidates>({
    cacheKey: travelKeys.cityCandidates(tripId, destinationId, search ?? ""),
    fetch: async () =>
      useCases.getCityCandidatesUseCase.execute({
        destinationId,
        id: tripId,
        q: search,
      }),
    keepPreviousData: true,
  });
  const save = useMutation<
    { destinationId: string; id: string; q?: string; sourceId: number },
    WeatherDestination
  >({
    cacheKey: [useCases.setDestinationCityUseCase.uniqueName],
    fetch: useCases.setDestinationCityUseCase.execute,
  });
  const destination = tripQuery.data?.destinations.find(
    (item) => item.id === destinationId,
  );
  const items = candidates.data?.items ?? [];
  const selectedId =
    chosen ?? candidates.data?.selectedSourceId ?? items[0]?.sourceId;
  const selected = items.find((item) => item.sourceId === selectedId);

  useEffect(() => {
    if (save.status === "success") {
      void invalidateTravel().then(closeModal);
    }
  }, [save.status, closeModal]);

  return {
    country: destination?.countryCode ?? "",
    failed: save.error !== null || (!!candidates.error && !candidates.data),
    isLoading: candidates.isFetching && !candidates.data,
    isSaving: save.isFetching,
    items,
    name: destination?.name ?? "",
    onChoose: (sourceId: number) => setChosen(sourceId),
    onClose: closeModal,
    onRetry: async () => candidates.refetch(),
    onSave: () => {
      if (selected) {
        save.mutate({
          destinationId,
          id: tripId,
          q: search,
          sourceId: selected.sourceId,
        });
      }
    },
    onSearch: (value: string) => {
      setText(value);
      setChosen(undefined);
    },
    selected,
    selectedId,
    text,
  };
}
