export interface CityCandidate {
  elevation?: number;
  name: string;
  region?: string;
  sourceId: number;
  timezone: string;
  typical?: { max: number; min: number; month: string };
}

export interface CityCandidates {
  items: CityCandidate[];
  selectedSourceId?: number;
}
export interface EmptyWeatherDay {
  date: string;
  destinationId?: string;
  kind: "NONE";
  reason: "NO_CITY" | "UNAVAILABLE";
}
export interface ForecastWeatherDay {
  apparentMax?: number;
  condition: WeatherCondition;
  date: string;
  destinationId: string;
  kind: "FORECAST";
  max: number;
  min: number;
  periods: WeatherPeriod[];
  precipitationMm?: number;
  rainChance?: number;
  sunrise?: string;
  sunset?: string;
  uvMax?: number;
  windMaxKmh?: number;
}

export type GeoStatus =
  | "AMBIGUOUS"
  | "MANUAL"
  | "NOT_FOUND"
  | "PENDING"
  | "RESOLVED";

export interface TripWeather {
  cityMode: WeatherCityMode;
  days: WeatherDay[];
  destinations: WeatherDestination[];
  // Why the weather service could not answer in this read.
  error?: WeatherError;
  // ISO instant of the oldest forecast used.
  fetchedAt?: string;
  stale: boolean;
  summaries: WeatherSummary[];
  truncated: boolean;
  unavailable: boolean;
}

export interface TypicalWeatherDay {
  condition: WeatherCondition;
  date: string;
  destinationId: string;
  // The first day the real forecast covers this date.
  forecastFrom: string;
  kind: "TYPICAL";
  max: number;
  maxRange: [number, number];
  min: number;
  precipitationMm: number;
  rainChance: number;
  sunrise?: string;
  sunset?: string;
  windMaxKmh: number;
  years: [number, number];
}

export type WeatherCityMode = "DESTINATION" | "ITINERARY" | "SINGLE";

// Spec 158: the weather of a trip (units are °C, mm and km/h) and the weather city of a destination.
export type WeatherCondition =
  | "CLEAR"
  | "CLOUDY"
  | "DRIZZLE"
  | "FOG"
  | "HEAVY_RAIN"
  | "PARTLY_CLOUDY"
  | "RAIN"
  | "SNOW"
  | "THUNDERSTORM";

export type WeatherDay =
  | EmptyWeatherDay
  | ForecastWeatherDay
  | TypicalWeatherDay;

export interface WeatherDestination {
  countryCode: string;
  geoLabel?: string;
  geoStatus: GeoStatus;
  id: string;
  name: string;
}

export type WeatherError =
  | "CIRCUIT_OPEN"
  | "DAILY_LIMIT"
  | "DISABLED"
  | "FAILED";

export interface WeatherPeriod {
  key: WeatherPeriodKey;
  rainChance?: number;
  temp?: number;
}

export type WeatherPeriodKey = "AFTERNOON" | "MORNING" | "NIGHT";

export interface WeatherSummary {
  days: number;
  destinationId: string;
  kind: "FORECAST" | "TYPICAL";
  max: number;
  min: number;
  rainDays: number;
}
