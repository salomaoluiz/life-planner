import { Text } from "@components";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";
import { dayOf, forecastText } from "@screens/Travel/models/weatherModel";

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

  return (
    <Text.Caption
      tone={day.kind === "FORECAST" ? "accent" : "secondary"}
      value={`${forecastText(day)}${day.kind === "FORECAST" && rain > 0 ? ` · ${rain}%` : ""}`}
    />
  );
}

export default WeatherDayChip;
