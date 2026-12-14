import {
  ForecastWeatherDay,
  TripWeather,
  WeatherDay,
  WeatherDestination,
} from "@domain/entities/travel/TripWeatherEntities";

const RAIN_CHANCE = 50;
const RAIN_MM = 2;
const COLD_BELOW = 10;
const HOT_ABOVE = 30;
const HOUR_MS = 3_600_000;

export interface CityOption {
  // `ITINERARY` or a destination id.
  key: string;
  name?: string;
}
export interface WeatherHint {
  cold?: { city: string; min: number };
  hot?: { max: number };
  rainDays: number;
}

function addDay(date: string): string {
  const [y, m, d] = date.split("-").map(Number);

  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

function cityName(
  destinationId: string | undefined,
  destinations: WeatherDestination[],
): string {
  return destinations.find((item) => item.id === destinationId)?.name ?? "";
}

// FR 10: "By itinerary" (only when the itinerary has cities) and one option per destination with a weather city.
function cityOptions(
  weather: TripWeather,
  itineraryAvailable: boolean,
): CityOption[] {
  return [
    ...(itineraryAvailable ? [{ key: "ITINERARY" }] : []),
    ...weather.destinations
      .filter(
        (item) =>
          item.geoStatus !== "NOT_FOUND" && item.geoStatus !== "PENDING",
      )
      .map((item) => ({ key: item.id, name: item.name })),
  ];
}

function dayOf(days: WeatherDay[], date: string): undefined | WeatherDay {
  return days.find((day) => day.date === date);
}

// "15° / 10°" (or "~14° / ~7°").
function forecastText(day: Exclude<WeatherDay, { kind: "NONE" }>): string {
  const { max, min } = tempText(day);

  return `${max} / ${min}`;
}

// "Updated 7 h ago": whole hours since the oldest forecast used.
function hoursSince(iso: string | undefined, now: Date): number | undefined {
  if (!iso) {
    return undefined;
  }

  return Math.max(0, Math.floor((now.getTime() - Date.parse(iso)) / HOUR_MS));
}

function isForecast(day: WeatherDay): day is ForecastWeatherDay {
  return day.kind === "FORECAST";
}

// Spec 158 FR 26: rain = a chance of 50% or more, or 2 mm or more.
function isRainy(day: ForecastWeatherDay): boolean {
  return (
    (day.rainChance ?? 0) >= RAIN_CHANCE ||
    (day.precipitationMm ?? 0) >= RAIN_MM
  );
}

// FR 26: the discreet note of the packing list, from the FORECAST days only (never the typical ones): the rain days, the
// coldest minimum below 10 °C with its city and the highest maximum above 30 °C. `null` when there is nothing to say.
function packingWeatherHint(
  days: WeatherDay[],
  destinations: WeatherDestination[],
): null | WeatherHint {
  const forecasts = days.filter(isForecast);
  const rainDays = forecasts.filter(isRainy).length;
  const coldest = forecasts.reduce<ForecastWeatherDay | undefined>(
    (best, day) => (!best || day.min < best.min ? day : best),
    undefined,
  );
  const hottest = forecasts.reduce<ForecastWeatherDay | undefined>(
    (best, day) => (!best || day.max > best.max ? day : best),
    undefined,
  );
  const cold =
    coldest && coldest.min < COLD_BELOW
      ? {
          city: cityName(coldest.destinationId, destinations),
          min: coldest.min,
        }
      : undefined;
  const hot =
    hottest && hottest.max > HOT_ABOVE ? { max: hottest.max } : undefined;

  return rainDays === 0 && !cold && !hot ? null : { cold, hot, rainDays };
}

// "15°" and "10°"; a typical day shows "~14°" (FR 15).
function tempText(day: Exclude<WeatherDay, { kind: "NONE" }>): {
  max: string;
  min: string;
} {
  const mark = day.kind === "TYPICAL" ? "~" : "";

  return { max: `${mark}${day.max}°`, min: `${mark}${day.min}°` };
}

// FR 23: today and tomorrow of the trip; a day without weather is missing.
function todayAndTomorrow(
  days: WeatherDay[],
  today: string,
): { today?: WeatherDay; tomorrow?: WeatherDay } {
  function known(date: string) {
    const day = dayOf(days, date);

    return day && day.kind !== "NONE" ? day : undefined;
  }

  return { today: known(today), tomorrow: known(addDay(today)) };
}

export {
  cityName,
  cityOptions,
  dayOf,
  forecastText,
  hoursSince,
  isRainy,
  packingWeatherHint,
  tempText,
  todayAndTomorrow,
};
