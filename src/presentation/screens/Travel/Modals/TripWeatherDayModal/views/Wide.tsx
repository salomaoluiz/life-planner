import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Callout,
  Card,
  ErrorState,
  IconButton,
  MetricBlock,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import {
  ForecastWeatherDay,
  TypicalWeatherDay,
} from "@domain/entities/travel/TripWeatherEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import WeatherIcon from "@screens/Travel/components/WeatherIcon";
import { forecastText } from "@screens/Travel/models/weatherModel";
import travelTestIds from "@screens/Travel/testIds";

import { TripWeatherDayVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.weather;

interface Fact {
  label: string;
  value: string;
}

const PERIOD_KEYS: Record<string, TranslationKeys> = {
  AFTERNOON: "travel.weather.day.afternoon",
  MORNING: "travel.weather.day.morning",
  NIGHT: "travel.weather.day.night",
};

// Spec 158 FR 22: two columns on a wide screen (left: icon, temperatures, kind and the facts; right: the three periods of a
// forecast day or "how it usually is" for a typical one), one compact column in a bottom sheet on a phone.
function Wide({ vm }: AdaptiveViewProps<TripWeatherDayVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";

  function forecastFacts(day: ForecastWeatherDay): Fact[] {
    const facts: Fact[] = [];

    if (day.precipitationMm !== undefined) {
      facts.push({
        label: t("travel.weather.day.rain"),
        value: t("travel.weather.day.rainValue", {
          mm: day.precipitationMm,
          percent: day.rainChance ?? 0,
        }),
      });
    }
    if (day.windMaxKmh !== undefined) {
      facts.push({
        label: t("travel.weather.day.wind"),
        value: t("travel.weather.day.windValue", { kmh: day.windMaxKmh }),
      });
    }
    if (day.uvMax !== undefined) {
      facts.push({
        label: t("travel.weather.day.uv"),
        value: String(day.uvMax),
      });
    }
    if (day.sunrise) {
      facts.push({
        label: t("travel.weather.day.sunrise"),
        value: day.sunrise,
      });
    }
    if (day.sunset) {
      facts.push({ label: t("travel.weather.day.sunset"), value: day.sunset });
    }
    if (day.apparentMax !== undefined) {
      facts.push({
        label: t("travel.weather.day.feelsLike"),
        value: `${day.apparentMax} °C`,
      });
    }

    return facts;
  }

  function typicalFacts(day: TypicalWeatherDay): Fact[] {
    const facts: Fact[] = [
      {
        label: t("travel.weather.day.rainChance"),
        value: t("travel.weather.day.rainChanceValue", {
          percent: day.rainChance,
        }),
      },
      {
        label: t("travel.weather.day.rainMm"),
        value: `${day.precipitationMm} mm`,
      },
      {
        label: t("travel.weather.day.windAverage"),
        value: t("travel.weather.day.windValue", { kmh: day.windMaxKmh }),
      },
    ];

    if (day.sunrise) {
      facts.push({
        label: t("travel.weather.day.sunrise"),
        value: day.sunrise,
      });
    }
    if (day.sunset) {
      facts.push({ label: t("travel.weather.day.sunset"), value: day.sunset });
    }
    facts.push({
      label: t("travel.weather.day.sourceLabel"),
      value: t("travel.weather.day.sourceValue"),
    });

    return facts;
  }

  function badgeOf(forecast: boolean): string {
    if (!forecast) {
      return t("travel.weather.day.typicalBadge");
    }
    if (vm.hours === undefined) {
      return t("travel.weather.day.forecastBadge");
    }

    return vm.hours === 0
      ? t("travel.weather.day.forecastBadgeNow")
      : t("travel.weather.day.forecastBadgeUpdated", { hours: vm.hours });
  }

  function renderRight(day: ForecastWeatherDay | TypicalWeatherDay) {
    if (day.kind === "FORECAST") {
      return (
        <>
          <Text.BodyStrong value={t("travel.weather.day.duringDay")} />
          <Card padding="sm">
            <View style={styles.periods}>
              {day.periods.map((period) => (
                <View key={period.key} style={styles.period}>
                  <View style={styles.periodName}>
                    <Text.Caption
                      tone="secondary"
                      value={t(PERIOD_KEYS[period.key])}
                    />
                  </View>
                  <View style={styles.periodTemp}>
                    <Text.BodyStrong
                      value={
                        period.temp === undefined ? "—" : `${period.temp} °C`
                      }
                    />
                  </View>
                  <Text.Caption
                    tone="accent"
                    value={
                      period.rainChance === undefined
                        ? ""
                        : `${period.rainChance}%`
                    }
                  />
                </View>
              ))}
            </View>
          </Card>
          <Text.Caption
            tone="secondary"
            value={t("travel.weather.day.periodsNote")}
          />
        </>
      );
    }

    return (
      <>
        <Text.BodyStrong value={t("travel.weather.day.typicalTitle")} />
        <Card padding="md" variant="raised">
          <View style={styles.typical}>
            <Text.Body
              value={t("travel.weather.day.average", {
                date: vm.dayLabel,
                from: day.years[0],
                to: day.years[1],
              })}
            />
            <Text.Body
              value={t("travel.weather.day.typicalRange", {
                high: day.maxRange[1],
                low: day.maxRange[0],
              })}
            />
            <Text.Body
              value={t("travel.weather.day.typicalRain", {
                percent: day.rainChance,
              })}
            />
          </View>
        </Card>
        <Callout tone="accent">
          <Text.Body
            value={t("travel.weather.day.forecastAppears", {
              date: day.forecastFrom,
            })}
          />
        </Callout>
      </>
    );
  }

  function renderDay() {
    const { day } = vm;

    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (!day) {
      return (
        <ErrorState
          message={t("travel.weather.unavailable")}
          onRetry={vm.onRetry}
          retryLabel={t("travel.weather.retry")}
        />
      );
    }

    const forecast = day.kind === "FORECAST";
    const facts =
      day.kind === "FORECAST" ? forecastFacts(day) : typicalFacts(day);

    return (
      <View style={compact ? styles.columnsCompact : styles.columns}>
        <View style={styles.column}>
          <Card padding="md" variant="raised">
            <View style={styles.hero}>
              <WeatherIcon condition={day.condition} size={56} />
              <View style={styles.heroText}>
                <Text.Overline
                  tone={forecast ? "accent" : "secondary"}
                  value={badgeOf(forecast)}
                />
                <Text.Display value={forecastText(day)} />
                <Text.Caption
                  tone="secondary"
                  value={t(`travel.weather.conditions.${day.condition}`)}
                />
              </View>
            </View>
          </Card>
          <View style={styles.facts}>
            {facts.map((fact) => (
              <View key={fact.label} style={styles.fact}>
                <MetricBlock label={fact.label} value={fact.value} />
              </View>
            ))}
          </View>
        </View>
        <View style={styles.column}>{renderRight(day)}</View>
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("travel.weather.day.close")}
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={
        vm.dayNumber
          ? t("travel.weather.day.dayOfTrip", { day: vm.dayNumber })
          : undefined
      }
      testID={ids.dayModal}
      title={`${vm.dayLabel}${vm.city ? ` · ${vm.city}` : ""}`}
      visible
    >
      <View style={styles.arrows}>
        <IconButton
          accessibilityLabel={t("travel.weather.day.previous")}
          disabled={!vm.hasPrevious}
          name="chevron-left"
          onPress={vm.onPrevious}
          testID={ids.dayModalPrev}
        />
        <IconButton
          accessibilityLabel={t("travel.weather.day.next")}
          disabled={!vm.hasNext}
          name="chevron-right"
          onPress={vm.onNext}
          testID={ids.dayModalNext}
        />
      </View>
      {renderDay()}
      <Button.Primary
        fullWidth
        label={t("travel.weather.day.close")}
        onPress={vm.onClose}
        testID={ids.dayModalClose}
      />
    </BottomSheet>
  );
}

export default Wide;
