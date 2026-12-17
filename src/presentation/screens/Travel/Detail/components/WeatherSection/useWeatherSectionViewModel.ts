import { useState } from "react";

import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import {
  TripWeather,
  WeatherDay,
} from "@domain/entities/travel/TripWeatherEntities";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";
import { weekdayShort } from "@screens/Travel/models/itineraryModel";
import { formatDay, localToday } from "@screens/Travel/models/tripDates";
import {
  cityName,
  cityOptions,
  hoursSince,
} from "@screens/Travel/models/weatherModel";

export type WeatherSectionVM = ReturnType<typeof useWeatherSectionViewModel>;

export default useWeatherSectionViewModel;

const AUTO = "AUTO";
const ITINERARY = "ITINERARY";

export interface WeatherCell {
  // The city name, only on the first day of each city (spec 158 FR 21).
  city: string;
  date: string;
  day: WeatherDay;
  label: string;
  weekday: string;
}

function isOver(trip: Trip): boolean {
  return (
    trip.status === TripStatus.DONE ||
    trip.status === TripStatus.CANCELLED ||
    (!!trip.endDate && trip.endDate < localToday())
  );
}

// Spec 158 FR 21 ("Web · Detalhe da viagem: seção Clima"): the summary per city, the city selector, a strip of day cells,
// the selected day and the freshness of the data. It never fails the trip: an error reads as "unavailable".
function useWeatherSectionViewModel(trip: Trip) {
  const { openModal } = useModalNavigation();
  const languageTag = useTranslationLocale().getLocale().languageTag;
  const over = isOver(trip);
  const [selected, setSelected] = useState(AUTO);
  const [selectedDate, setSelectedDate] = useState<string>();
  const forcedId = selected === AUTO ? undefined : selected;
  const base = useTripWeather(trip.id, { enabled: !over });
  const forced = useTripWeather(trip.id, {
    destinationId: forcedId,
    enabled: !over && forcedId !== undefined,
  });
  const query = forcedId ? forced : base;
  const weather: TripWeather | undefined = query.data;
  const itineraryAvailable = base.data?.cityMode === "ITINERARY";
  const today = localToday();
  const days = weather?.days ?? [];
  const firstCity = days.find((day) => day.kind !== "NONE")?.destinationId;
  const options = base.data ? cityOptions(base.data, itineraryAvailable) : [];
  const automatic = itineraryAvailable
    ? ITINERARY
    : (firstCity ?? options[0]?.key ?? "");
  const value = selected === AUTO ? automatic : selected;
  // Spec 158 FR 21: with more than one city among the days, every cell says its own city.
  const severalCities =
    new Set(
      days.flatMap((day) => (day.kind === "NONE" ? [] : [day.destinationId])),
    ).size > 1;
  const cells: WeatherCell[] = days.map((day) => ({
    city:
      severalCities && day.kind !== "NONE"
        ? cityName(day.destinationId, weather?.destinations ?? [])
        : "",
    date: day.date,
    day,
    label: formatDay(day.date, languageTag, today),
    weekday: weekdayShort(day.date, languageTag),
  }));
  const current = days.find((day) => day.date === selectedDate) ?? days[0];
  const noCity =
    days.length > 0 &&
    days.every((day) => day.kind === "NONE" && day.reason === "NO_CITY");
  const answered = days.some((day) => day.kind !== "NONE");
  // A trip with several cities: the ones that could not be read are named (the others keep their weather).
  const failedCities = answered
    ? (weather?.destinations ?? []).filter((item) =>
        days.some(
          (day) =>
            day.kind === "NONE" &&
            day.reason === "UNAVAILABLE" &&
            day.destinationId === item.id,
        ),
      )
    : [];
  const unavailable =
    (query.error !== null && query.error !== undefined && !weather) ||
    weather?.unavailable === true;

  return {
    cells,
    chooseCity: () =>
      openModal("travel_trip_form", { focus: "destinations", id: trip.id }),
    current,
    currentCity: cityName(current?.destinationId, weather?.destinations ?? []),
    // A request that failed before any answer reads as FAILED (the API reason is in `weather.error`).
    error:
      weather?.error ??
      (query.error && !weather ? ("FAILED" as const) : undefined),
    failedCities,
    hidden: over || (!!weather && days.length === 0 && !unavailable),
    hours: hoursSince(weather?.fetchedAt, new Date()),
    isLoading: query.isFetching && !weather,
    missing: (weather?.destinations ?? []).filter(
      (item) => item.geoStatus === "NOT_FOUND",
    ),
    noCity,
    onOpenDay: () =>
      current
        ? openModal("travel_weather_day", {
            date: current.date,
            destinationId: forcedId,
            tripId: trip.id,
          })
        : undefined,
    onRetry: async () => query.refetch(),
    onSelectCity: (key: string) => setSelected(key === ITINERARY ? AUTO : key),
    onSelectDay: (date: string) => setSelectedDate(date),
    options,
    stale: weather?.stale === true,
    summaries: (weather?.summaries ?? []).map((summary) => ({
      ...summary,
      city: cityName(summary.destinationId, weather?.destinations ?? []),
    })),
    truncated: weather?.truncated === true,
    unavailable,
    value,
  };
}
