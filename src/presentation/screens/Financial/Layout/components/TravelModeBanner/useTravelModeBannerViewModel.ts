import { router } from "expo-router";
import { useEffect } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripDay } from "@domain/entities/travel/TripDayEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useTravelMode from "@screens/Travel/hooks/useTravelMode";
import { toneOfState } from "@screens/Travel/models/dayModel";
import { localToday } from "@screens/Travel/models/tripDates";

function useTravelModeBannerViewModel() {
  const mode = useTravelMode();
  const trips = mode.data?.trips ?? [];
  // Spec 147 FR 20: "Today: R$ X left" only when exactly one trip is active and it has an allowance today.
  const single = trips.length === 1 ? trips[0] : undefined;
  const day = useQuery<TripDay>({
    cacheKey: travelKeys.day(single?.id ?? "", true),
    enabled: !!single,
    fetch: async () =>
      useCases.getTripDayUseCase.execute({
        id: single?.id ?? "",
        summary: true,
        today: localToday(),
      }),
  }).data;
  const allowance = single && day?.available ? day.allowance : null;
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
    today:
      day?.available && allowance
        ? {
            amount: Math.abs(allowance.leftToday),
            over: allowance.leftToday < 0,
            tone: toneOfState(day.state),
          }
        : undefined,
    visible: trips.length > 0,
  };
}

export default useTravelModeBannerViewModel;
