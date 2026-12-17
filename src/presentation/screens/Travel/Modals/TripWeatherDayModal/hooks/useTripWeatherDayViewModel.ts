import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";
import { weekdayShort } from "@screens/Travel/models/itineraryModel";
import {
  daysBetween,
  formatDay,
  localToday,
} from "@screens/Travel/models/tripDates";
import { cityName, hoursSince } from "@screens/Travel/models/weatherModel";

export type TripWeatherDayVM = ReturnType<typeof useTripWeatherDayViewModel>;

export default useTripWeatherDayViewModel;

// Spec 158 FR 22: one day of the weather read the trip detail already holds (same key, so no new request), with the
// previous and next day across the days that have weather.
function useTripWeatherDayViewModel() {
  const params = useLocalSearchParams<{
    date: string;
    destinationId?: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const languageTag = useTranslationLocale().getLocale().languageTag;
  const [date, setDate] = useState(params.date);
  const weatherQuery = useTripWeather(params.tripId, {
    destinationId:
      params.destinationId === "" ? undefined : params.destinationId,
  });
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(params.tripId),
    fetch: async () =>
      useCases.getTripUseCase.execute({
        id: params.tripId,
        today: localToday(),
      }),
  });
  const weather = weatherQuery.data;
  const days = (weather?.days ?? []).filter((item) => item.kind !== "NONE");
  const index = days.findIndex((item) => item.date === date);
  const day = index >= 0 ? days[index] : undefined;
  const trip = tripQuery.data;
  const today = localToday();

  return {
    city: cityName(day?.destinationId, weather?.destinations ?? []),
    day,
    dayLabel: day
      ? `${weekdayShort(day.date, languageTag)}, ${formatDay(day.date, languageTag, today)}`
      : "",
    dayNumber:
      trip?.startDate && day
        ? daysBetween(trip.startDate, day.date) + 1
        : undefined,
    hasNext: index >= 0 && index < days.length - 1,
    hasPrevious: index > 0,
    hours: hoursSince(weather?.fetchedAt, new Date()),
    isLoading: weatherQuery.isFetching && !weather,
    onClose: closeModal,
    onNext: () => {
      if (index >= 0 && index < days.length - 1) {
        setDate(days[index + 1].date);
      }
    },
    onPrevious: () => {
      if (index > 0) {
        setDate(days[index - 1].date);
      }
    },
    onRetry: async () => weatherQuery.refetch(),
  };
}
