import {
  CityCandidate,
  CityCandidates,
  EmptyWeatherDay,
  ForecastWeatherDay,
  GeoStatus,
  TripWeather,
  TypicalWeatherDay,
  WeatherCityMode,
  WeatherCondition,
  WeatherDay,
  WeatherDestination,
  WeatherError,
  WeatherPeriod,
  WeatherPeriodKey,
  WeatherSummary,
} from "@domain/entities/travel/TripWeatherEntities";

type Json = Record<string, unknown>;

const GEO_STATUSES: GeoStatus[] = [
  "AMBIGUOUS",
  "MANUAL",
  "NOT_FOUND",
  "PENDING",
  "RESOLVED",
];
const CITY_MODES: WeatherCityMode[] = ["DESTINATION", "ITINERARY", "SINGLE"];
const CONDITIONS: WeatherCondition[] = [
  "CLEAR",
  "CLOUDY",
  "DRIZZLE",
  "FOG",
  "HEAVY_RAIN",
  "PARTLY_CLOUDY",
  "RAIN",
  "SNOW",
  "THUNDERSTORM",
];
const ERRORS: WeatherError[] = [
  "CIRCUIT_OPEN",
  "DAILY_LIMIT",
  "DISABLED",
  "FAILED",
];
const PERIODS: WeatherPeriodKey[] = ["MORNING", "AFTERNOON", "NIGHT"];

// Spec 158 section 7. Tolerant: an unknown condition reads as cloudy, a missing list is empty, a missing status is pending.
class TripWeatherModel {
  static toCandidates(data: Json): CityCandidates {
    return {
      items: (Array.isArray(data.items) ? (data.items as Json[]) : []).map(
        (item) => TripWeatherModel.toCandidate(item),
      ),
      selectedSourceId: num(data.selectedSourceId),
    };
  }

  static toDay(data: Json): WeatherDay {
    if (data.kind === "FORECAST") {
      return TripWeatherModel.toForecastDay(data);
    }
    if (data.kind === "TYPICAL") {
      return TripWeatherModel.toTypicalDay(data);
    }

    return {
      date: String(data.date),
      destinationId: text(data.destinationId),
      kind: "NONE",
      reason: data.reason === "UNAVAILABLE" ? "UNAVAILABLE" : "NO_CITY",
    } satisfies EmptyWeatherDay;
  }

  static toDestination(data: Json): WeatherDestination {
    return {
      countryCode: String(data.countryCode ?? ""),
      geoLabel: text(data.geoLabel),
      geoStatus: TripWeatherModel.toGeoStatus(data.geoStatus),
      id: String(data.id),
      name: String(data.name ?? ""),
    };
  }

  static toGeoStatus(value: unknown): GeoStatus {
    return GEO_STATUSES.includes(value as GeoStatus)
      ? (value as GeoStatus)
      : "PENDING";
  }

  static toWeather(data: Json): TripWeather {
    function list(value: unknown): Json[] {
      return Array.isArray(value) ? (value as Json[]) : [];
    }

    return {
      cityMode: CITY_MODES.includes(data.cityMode as WeatherCityMode)
        ? (data.cityMode as WeatherCityMode)
        : "DESTINATION",
      days: list(data.days).map((day) => TripWeatherModel.toDay(day)),
      destinations: list(data.destinations).map((item) =>
        TripWeatherModel.toDestination(item),
      ),
      error: ERRORS.includes(data.error as WeatherError)
        ? (data.error as WeatherError)
        : undefined,
      fetchedAt: text(data.fetchedAt),
      stale: data.stale === true,
      summaries: list(data.summaries).map(
        (item): WeatherSummary => ({
          days: Number(item.days ?? 0),
          destinationId: String(item.destinationId),
          kind: item.kind === "TYPICAL" ? "TYPICAL" : "FORECAST",
          max: Number(item.max ?? 0),
          min: Number(item.min ?? 0),
          rainDays: Number(item.rainDays ?? 0),
        }),
      ),
      truncated: data.truncated === true,
      unavailable: data.unavailable === true,
    };
  }

  private static condition(value: unknown): WeatherCondition {
    return CONDITIONS.includes(value as WeatherCondition)
      ? (value as WeatherCondition)
      : "CLOUDY";
  }

  private static toCandidate(data: Json): CityCandidate {
    const typical = data.typical as Json | undefined;

    return {
      elevation: num(data.elevation),
      name: String(data.name ?? ""),
      region: text(data.region),
      sourceId: Number(data.sourceId),
      timezone: String(data.timezone ?? ""),
      typical: typical
        ? {
            max: Number(typical.max ?? 0),
            min: Number(typical.min ?? 0),
            month: String(typical.month ?? ""),
          }
        : undefined,
    };
  }

  private static toForecastDay(data: Json): ForecastWeatherDay {
    const periods = Array.isArray(data.periods) ? (data.periods as Json[]) : [];

    return {
      apparentMax: num(data.apparentMax),
      condition: TripWeatherModel.condition(data.condition),
      date: String(data.date),
      destinationId: String(data.destinationId),
      kind: "FORECAST",
      max: Number(data.max ?? 0),
      min: Number(data.min ?? 0),
      periods: periods
        .filter((period) => PERIODS.includes(period.key as WeatherPeriodKey))
        .map(
          (period): WeatherPeriod => ({
            key: period.key as WeatherPeriodKey,
            rainChance: num(period.rainChance),
            temp: num(period.temp),
          }),
        ),
      precipitationMm: num(data.precipitationMm),
      rainChance: num(data.rainChance),
      sunrise: text(data.sunrise),
      sunset: text(data.sunset),
      uvMax: num(data.uvMax),
      windMaxKmh: num(data.windMaxKmh),
    };
  }

  private static toTypicalDay(data: Json): TypicalWeatherDay {
    return {
      condition: TripWeatherModel.condition(data.condition),
      date: String(data.date),
      destinationId: String(data.destinationId),
      forecastFrom: String(data.forecastFrom ?? ""),
      kind: "TYPICAL",
      max: Number(data.max ?? 0),
      maxRange: pair(data.maxRange),
      min: Number(data.min ?? 0),
      precipitationMm: Number(data.precipitationMm ?? 0),
      rainChance: Number(data.rainChance ?? 0),
      sunrise: text(data.sunrise),
      sunset: text(data.sunset),
      windMaxKmh: Number(data.windMaxKmh ?? 0),
      years: pair(data.years),
    };
  }
}
function num(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}
function pair(value: unknown): [number, number] {
  return Array.isArray(value) && value.length === 2
    ? [Number(value[0]), Number(value[1])]
    : [0, 0];
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

export default TripWeatherModel;
