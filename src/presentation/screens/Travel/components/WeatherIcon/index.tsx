import { Icon } from "@components";
import { WeatherCondition } from "@domain/entities/travel/TripWeatherEntities";
import { useTheme } from "@presentation/theme";

const ICONS: Record<WeatherCondition, string> = {
  CLEAR: "weather-sunny",
  CLOUDY: "weather-cloudy",
  DRIZZLE: "weather-partly-rainy",
  FOG: "weather-fog",
  HEAVY_RAIN: "weather-pouring",
  PARTLY_CLOUDY: "weather-partly-cloudy",
  RAIN: "weather-rainy",
  SNOW: "weather-snowy",
  THUNDERSTORM: "weather-lightning",
};

interface Props {
  condition: WeatherCondition;
  size?: number;
  testID?: string;
}

// Spec 158 section 8: one stroke icon per condition key (never an emoji).
function WeatherIcon({ condition, size = 28, testID }: Props) {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Icon
      color={condition === "CLEAR" ? colors.warning : colors.textSecondary}
      name={ICONS[condition]}
      size={size}
      testID={testID}
    />
  );
}

export { ICONS };
export default WeatherIcon;
