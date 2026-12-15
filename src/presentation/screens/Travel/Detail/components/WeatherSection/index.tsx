import { ScrollView, View } from "react-native";

import { Button, Callout, Card, SegmentedControl, Text } from "@components";
import Skeleton from "@components/Skeleton";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import WeatherIcon from "@screens/Travel/components/WeatherIcon";
import { tempText } from "@screens/Travel/models/weatherModel";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";
import useWeatherSectionViewModel, {
  WeatherCell,
} from "./useWeatherSectionViewModel";

const ids = travelTestIds.weather;

interface Props {
  trip: Trip;
}

// Spec 158 FR 21 ("Web · Detalhe da viagem: seção Clima"): the card with the summary per city, the city selector, the legend,
// the strip of days (solid outline = forecast, dashed = typical with "~") and the selected day with "See the day".
function WeatherSection({ trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useWeatherSectionViewModel(trip);

  if (vm.hidden) {
    return null;
  }

  function cellAria(cell: WeatherCell) {
    const { day } = cell;

    if (day.kind === "NONE") {
      return cell.label;
    }

    return t(
      day.kind === "TYPICAL"
        ? "travel.weather.cellAriaTypical"
        : "travel.weather.aria",
      {
        condition: t(`travel.weather.conditions.${day.condition}`),
        date: cell.label,
        kind: t("travel.weather.selectedForecast").toLowerCase(),
        max: day.max,
        min: day.min,
        rain: day.kind === "FORECAST" ? (day.rainChance ?? 0) : day.rainChance,
      },
    );
  }

  function renderCell(cell: WeatherCell) {
    const { day } = cell;
    const selected = vm.current?.date === cell.date && day.kind !== "NONE";

    return (
      <View key={cell.date} style={styles.cellBox}>
        <Card
          accent={selected}
          accessibilityLabel={cellAria(cell)}
          onPress={() => vm.onSelectDay(cell.date)}
          padding="sm"
          testID={ids.cell(cell.date)}
          variant={day.kind === "FORECAST" ? "default" : "dashed"}
        >
          <View style={styles.cell}>
            <Text.Overline value={cell.weekday} />
            <Text.BodyStrong value={cell.label} />
            {day.kind === "NONE" ? (
              <Text.Caption tone="secondary" value="—" />
            ) : (
              <>
                <WeatherIcon condition={day.condition} />
                <Text.BodyStrong value={tempText(day).max} />
                <Text.Caption tone="secondary" value={tempText(day).min} />
                <Text.Caption tone="accent" value={`${day.rainChance ?? 0}%`} />
              </>
            )}
            <View style={styles.city}>
              <Text.Overline value={cell.city} />
            </View>
          </View>
        </Card>
      </View>
    );
  }

  function renderSummary() {
    if (vm.summaries.length === 0) {
      return null;
    }

    return (
      <Text.BodyStrong
        value={vm.summaries
          .map(
            (summary) =>
              `${t(
                summary.kind === "FORECAST"
                  ? "travel.weather.summary.forecast"
                  : "travel.weather.summary.typical",
                { city: summary.city, max: summary.max, min: summary.min },
              )}${
                summary.rainDays > 0
                  ? t(
                      (summary.rainDays === 1
                        ? "travel.weather.summary.rain_one"
                        : "travel.weather.summary.rain_other") as TranslationKeys,
                      { count: summary.rainDays },
                    )
                  : ""
              }`,
          )
          .join(" · ")}
      />
    );
  }

  function renderFreshness() {
    if (vm.stale && vm.hours !== undefined) {
      return (
        <Text.Caption
          testID={ids.stale}
          tone="warning"
          value={t("travel.weather.stale", { hours: vm.hours })}
        />
      );
    }

    let text = t("travel.weather.attribution");

    if (vm.hours === 0) {
      text = t("travel.weather.updatedNow");
    } else if (vm.hours !== undefined) {
      text = t("travel.weather.updated", { hours: vm.hours });
    }

    return <Text.Caption tone="secondary" value={text} />;
  }

  function renderCurrent() {
    const day = vm.current;

    if (!day || day.kind === "NONE") {
      return null;
    }

    const title = `${vm.cells.find((cell) => cell.date === day.date)?.weekday}, ${
      vm.cells.find((cell) => cell.date === day.date)?.label
    }${vm.currentCity ? ` · ${vm.currentCity}` : ""}`;

    return (
      <View style={styles.footer}>
        <View style={styles.footerText}>
          <Text.Overline
            tone={day.kind === "FORECAST" ? "accent" : "secondary"}
            value={
              day.kind === "FORECAST"
                ? t("travel.weather.selectedForecast")
                : t("travel.weather.selectedTypical", {
                    from: day.years[0],
                    to: day.years[1],
                  })
            }
          />
          <Text.Heading value={title} />
          <Text.Caption
            tone="secondary"
            value={
              day.kind === "FORECAST"
                ? t(
                    day.windMaxKmh === undefined
                      ? "travel.weather.line.forecastNoWind"
                      : "travel.weather.line.forecast",
                    {
                      max: day.max,
                      min: day.min,
                      rain: day.rainChance ?? 0,
                      wind: day.windMaxKmh,
                    },
                  )
                : t("travel.weather.line.typical", {
                    max: day.max,
                    min: day.min,
                    rain: day.rainChance,
                  })
            }
          />
        </View>
        <Button.Primary
          label={t("travel.weather.seeDay")}
          onPress={vm.onOpenDay}
          testID={ids.seeDay}
        />
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.unavailable) {
      return (
        <View style={styles.states} testID={ids.unavailable}>
          <Text.BodyStrong value={t("travel.weather.unavailable")} />
          <Text.Body
            tone="secondary"
            value={t("travel.weather.unavailableBody")}
          />
          {vm.error ? (
            <Text.Caption
              testID={ids.error}
              tone="expense"
              value={t(`travel.weather.error.${vm.error}`)}
            />
          ) : null}
          <Button.Ghost
            inline
            label={t("travel.weather.retry")}
            onPress={vm.onRetry}
          />
        </View>
      );
    }
    if (vm.noCity) {
      return (
        <View style={styles.states} testID={ids.noCity}>
          <Text.Body value={t("travel.weather.noCity")} />
          <Button.Ghost
            inline
            label={t("travel.weather.chooseCity")}
            onPress={vm.chooseCity}
            testID={ids.chooseCity}
          />
        </View>
      );
    }

    return (
      <View style={styles.section}>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={styles.legendKey}>
              <Card accent fill padding="none">
                <View />
              </Card>
            </View>
            <Text.Caption
              tone="secondary"
              value={t("travel.weather.legendForecast")}
            />
          </View>
          <View style={styles.legendItem}>
            <View style={styles.legendKey}>
              <Card fill padding="none" variant="dashed">
                <View />
              </Card>
            </View>
            <Text.Caption
              tone="secondary"
              value={t("travel.weather.legendTypical")}
            />
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.strip}>{vm.cells.map(renderCell)}</View>
        </ScrollView>
        {vm.truncated ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.weather.truncated")}
          />
        ) : null}
        {vm.missing.map((destination) => (
          <Callout key={destination.id} tone="warning">
            <Text.BodyStrong
              value={t("travel.weather.notFound", { name: destination.name })}
            />
            <Text.Caption
              tone="secondary"
              value={t("travel.weather.notFoundBody")}
            />
            <Button.Ghost
              inline
              label={t("travel.weather.chooseCity")}
              onPress={vm.chooseCity}
            />
          </Callout>
        ))}
        {vm.failedCities.map((destination) => (
          <Callout key={destination.id} tone="warning">
            <Text.BodyStrong
              value={t("travel.weather.cityFailed", { name: destination.name })}
            />
            {vm.error ? (
              <Text.Caption
                tone="secondary"
                value={t(`travel.weather.error.${vm.error}`)}
              />
            ) : null}
            <Button.Ghost
              inline
              label={t("travel.weather.retry")}
              onPress={vm.onRetry}
              testID={ids.cityRetry(destination.id)}
            />
          </Callout>
        ))}
        {renderCurrent()}
      </View>
    );
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <View style={styles.body}>
            <Text.Heading value={t("travel.weather.title")} />
            {renderSummary()}
            {renderFreshness()}
          </View>
          {vm.options.length > 1 ? (
            <SegmentedControl
              accessibilityLabel={t("travel.weather.citySelector")}
              onChange={vm.onSelectCity}
              options={vm.options.map((option) => ({
                label: option.name ?? t("travel.weather.byItinerary"),
                value: option.key,
              }))}
              testID={ids.citySelector}
              value={vm.value}
            />
          ) : null}
        </View>
        {renderBody()}
      </View>
    </Card>
  );
}

export default WeatherSection;
