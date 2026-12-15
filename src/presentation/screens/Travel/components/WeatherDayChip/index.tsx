import { Text } from "@components";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";
import {
  cityName,
  dayOf,
  forecastText,
} from "@screens/Travel/models/weatherModel";

interface Props {
  date: string;
  tripId: string;
}

// Spec 158 FR 25: the header of an itinerary day shows "15° / 10° · 80%" (typical days with "~"), read from the weather the
// detail already holds, so it follows the same city rule. Nothing when the day has no weather.
function WeatherDayChip({ date, tripId }: Props) {
  const query = useTripWeather(tripId);
  const day = dayOf(query.data?.days ?? [], date);

  if (!day || day.kind === "NONE") {
    return null;
  }

  const rain = day.rainChance ?? 0;
  // With more than one city among the days, the chip says which city its weather is from.
  const severalCities =
    new Set(
      (query.data?.days ?? []).flatMap((item) =>
        item.kind === "NONE" ? [] : [item.destinationId],
      ),
    ).size > 1;
  const city = severalCities
    ? cityName(day.destinationId, query.data?.destinations ?? [])
    : "";
  const text = `${forecastText(day)}${day.kind === "FORECAST" && rain > 0 ? ` · ${rain}%` : ""}`;

  return (
    <Text.Caption
      tone={day.kind === "FORECAST" ? "accent" : "secondary"}
      value={city ? `${city} · ${text}` : text}
    />
  );
}

export default WeatherDayChip;
