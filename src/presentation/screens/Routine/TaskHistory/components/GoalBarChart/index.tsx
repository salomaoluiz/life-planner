import { GoalBars, SurfaceBlock, Text } from "@components";
import {
  RoutineGoalSeries,
  RoutineGoalUnit,
} from "@domain/entities/routine/RoutineGoalEntities";
import { formatGoalAmount } from "@domain/services/routine/routineGoalAmount";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { goalUnitText } from "@screens/Routine/models/goalUnitText";
import { formatShortDay } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

export interface GoalBarChartProps {
  compact?: boolean;
  series: RoutineGoalSeries;
  unit: { unit: RoutineGoalUnit; unitLabel?: string };
}

const ids = routineTestIds.history;
const HEIGHT = 240;
const HEIGHT_COMPACT = 150;

// Spec 191 FR 19 (artboard "Web · Histórico, Semana e card da Home"): the last 30 days as bars, the goal as a solid line and
// the average as a dashed one. A bar is green when the day reached the goal stored on it, amber otherwise; a skipped or
// not due day has no bar. The chart is one labelled image and a hidden list says the 30 values to screen readers.
function GoalBarChart({ compact, series, unit }: GoalBarChartProps) {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const word = goalUnitText(t, unit, series.currentGoal);
  const goalText = formatGoalAmount(series.currentGoal, languageTag);
  const averageText =
    series.average === undefined
      ? undefined
      : formatGoalAmount(series.average, languageTag);
  const params = { average: averageText, goal: goalText, unit: word };
  const first = series.days[0]?.date;
  const last = series.days[series.days.length - 1]?.date;

  function spoken(day: RoutineGoalSeries["days"][number]): string {
    const day0 = formatShortDay(day.date, t);

    if (day.skipped) {
      return `${day0}: ${t("routines.week.state.skipped")}`;
    }

    return day.total === undefined
      ? day0
      : `${day0}: ${formatGoalAmount(day.total, languageTag)}`;
  }

  return (
    <SurfaceBlock gap={10} testID={ids.goalChart}>
      <Text.Heading
        accessibilityRole="header"
        size={16}
        value={t("routines.goal.chartTitle")}
        weight="800"
      />
      <Text.Caption
        size={13}
        tone="secondary"
        value={t(
          averageText ? "routines.goal.average" : "routines.goal.modalSubtitle",
          params,
        )}
        weight="700"
      />
      <GoalBars
        accessibilityLabel={t(
          averageText
            ? "routines.goal.chartLabel"
            : "routines.goal.chartLabelNoAverage",
          params,
        )}
        average={series.average}
        bars={series.days.map((day) => ({
          key: day.date,
          reached:
            day.total !== undefined && day.total >= (day.goal ?? Infinity),
          spoken: spoken(day),
          value: day.skipped === true ? undefined : day.total,
        }))}
        goal={series.currentGoal}
        height={compact ? HEIGHT_COMPACT : HEIGHT}
        tableLabel={t("routines.goal.chartTable")}
        testID={`${ids.goalChart}.bars`}
      />
      {first && last ? (
        <Text.Caption
          size={11}
          tone="secondary"
          value={`${formatShortDay(first, t)} — ${formatShortDay(last, t)}`}
          weight="700"
        />
      ) : null}
      <Text.Caption
        size={12}
        tone="secondary"
        value={t("routines.goal.chartNote")}
        weight="600"
      />
    </SurfaceBlock>
  );
}

export default GoalBarChart;
