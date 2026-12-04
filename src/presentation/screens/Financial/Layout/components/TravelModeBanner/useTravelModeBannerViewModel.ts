import { router } from "expo-router";
import { useEffect } from "react";

import { useCases } from "@application/useCases";
import { useMutation } from "@infrastructure/fetcher";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useTravelMode from "@screens/Travel/hooks/useTravelMode";

function useTravelModeBannerViewModel() {
  const mode = useTravelMode();
  const trips = mode.data?.trips ?? [];
  const turnOff = useMutation({
    cacheKey: [useCases.setTravelModeUseCase.uniqueName],
    fetch: async () => {
      // One tap turns the mode off for every active trip of the caller.
      await Promise.all(
        trips.map(async (trip) =>
          useCases.setTravelModeUseCase.execute({
            enabled: false,
            id: trip.id,
          }),
        ),
      );
    },
  });

  useEffect(() => {
    if (turnOff.status === "success") {
      void invalidateTravel();
      turnOff.reset();
    }
  }, [turnOff.status]);

  function onOpenTrip() {
    const trip = trips[0];

    if (trip) {
      router.push(`/travel/trip/${trip.id}` as never);
    }
  }

  return {
    count: trips.length,
    isTurningOff: turnOff.isFetching,
    name: trips[0]?.name ?? "",
    onOpenTrip,
    onTurnOff: () => turnOff.mutate(undefined),
    visible: trips.length > 0,
  };
}

export default useTravelModeBannerViewModel;
