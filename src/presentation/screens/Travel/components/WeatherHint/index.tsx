import { Callout, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";
import { packingWeatherHint } from "@screens/Travel/models/weatherModel";
import travelTestIds from "@screens/Travel/testIds";

interface Props {
  tripId: string;
}

// Spec 158 FR 26: a discreet note at the top of the packing list, from the forecast days only ("Rain forecast on 3 days ·
// cold at night (min 6 °C in Porto)"). It never adds items and says nothing for a typical-only trip.
function WeatherHint({ tripId }: Props) {
  const { t } = useTranslation();
  const query = useTripWeather(tripId);
  const hint = query.data
    ? packingWeatherHint(query.data.days, query.data.destinations)
    : null;

  if (!hint) {
    return null;
  }

  const parts = [
    hint.rainDays > 0
      ? t(pluralKey("travel.weather.hint.rain", hint.rainDays), {
          count: hint.rainDays,
        })
      : undefined,
    hint.cold
      ? t(
          hint.cold.city
            ? "travel.weather.hint.cold"
            : "travel.weather.hint.coldNoCity",
          { city: hint.cold.city, min: hint.cold.min },
        )
      : undefined,
    hint.hot ? t("travel.weather.hint.hot", { max: hint.hot.max }) : undefined,
  ].filter(Boolean);

  return (
    <Callout tone="accent">
      <Text.Body
        testID={travelTestIds.weather.packingHint}
        value={parts.join(" · ")}
      />
    </Callout>
  );
}

export default WeatherHint;
