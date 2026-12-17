import { View } from "react-native";

import { Text } from "@components";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { WeatherDay } from "@domain/entities/travel/TripWeatherEntities";
import { useTranslation } from "@presentation/i18n";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";
import { localToday } from "@screens/Travel/models/tripDates";
import {
  cityName,
  todayAndTomorrow,
} from "@screens/Travel/models/weatherModel";
import travelTestIds from "@screens/Travel/testIds";

interface Props {
  trip: Trip;
}

// Spec 158 FR 23: during the trip the day panel says the weather of today and tomorrow ("Today in Lisbon: 15° / 10° ·
// rain 80%"), from the weather read the detail already holds. Nothing when both days have no weather.
function WeatherDayLines({ trip }: Props) {
  const { t } = useTranslation();
  const today = localToday();
  const during =
    !!trip.startDate &&
    !!trip.endDate &&
    (trip.status === TripStatus.IN_PROGRESS ||
      (trip.startDate <= today && today <= trip.endDate));
  const query = useTripWeather(trip.id, { enabled: during });
  const days = todayAndTomorrow(query.data?.days ?? [], today);

  if (!during || (!days.today && !days.tomorrow)) {
    return null;
  }

  function line(
    day: undefined | WeatherDay,
    key: "today" | "tomorrow",
  ): React.ReactNode {
    if (!day || day.kind === "NONE") {
      return null;
    }

    const rain = day.rainChance ?? 0;
    const params = {
      city: cityName(day.destinationId, query.data?.destinations ?? []),
      max: day.max,
      min: day.min,
      rain,
    };

    return (
      <Text.Body
        tone={key === "today" ? "primary" : "secondary"}
        value={
          rain > 0
            ? t(
                key === "today"
                  ? "travel.weather.panel.todayRain"
                  : "travel.weather.panel.tomorrowRain",
                params,
              )
            : t(
                key === "today"
                  ? "travel.weather.panel.today"
                  : "travel.weather.panel.tomorrow",
                params,
              )
        }
      />
    );
  }

  return (
    <View testID={travelTestIds.weather.panelLines}>
      {line(days.today, "today")}
      {line(days.tomorrow, "tomorrow")}
    </View>
  );
}

export default WeatherDayLines;
