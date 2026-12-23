import { View } from "react-native";

import {
  Card,
  DateField,
  NumberStepper,
  SegmentedControl,
  Text,
  WeekdayPicker,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import {
  ROUTINE_INTERVAL_LIMITS,
  ROUTINE_MAX_TIMES_PER_WEEK,
} from "@domain/entities/routine/RoutineEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { toPickerDate } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

import { EveryUnit, TaskFormState } from "../models/taskFormMapping";

export interface FrequencyFieldsProps {
  onEveryIntervalChange: (value: number) => void;
  onEveryUnitChange: (unit: EveryUnit) => void;
  onOnceDateChange: (date?: Date) => void;
  onTimesChange: (value: number) => void;
  onWeekdaysChange: (days: number[]) => void;
  onWeeksChange: (value: number) => void;
  state: TaskFormState;
}

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;
const UNITS: { key: TranslationKeys; value: EveryUnit }[] = [
  { key: "routines.task.unit.day", value: "DAY" },
  { key: "routines.task.unit.month", value: "MONTH" },
  { key: "routines.task.unit.year", value: "YEAR" },
];

// Spec 173 FR 27: the fields of the chosen frequency kind, on a muted panel (Every day has none).
function FrequencyFields(props: FrequencyFieldsProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const ids = routineTestIds.task;
  const { state } = props;
  const row = {
    alignItems: "center" as const,
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: spacing.xs,
  };

  function stepper(
    label: string,
    testID: string,
    value: number,
    max: number,
    onChange: (next: number) => void,
  ) {
    return (
      <NumberStepper
        accessibilityLabel={label}
        decreaseLabel={t("routines.task.decrease")}
        increaseLabel={t("routines.task.increase")}
        max={max}
        min={1}
        onChange={onChange}
        testID={testID}
        value={value}
      />
    );
  }

  function renderKind() {
    switch (state.frequency) {
      case "daily":
        return null;
      case "every":
        return (
          <View style={{ gap: spacing.sm }}>
            <View style={row}>
              <Text.Body value={t("routines.task.everyPrefix")} />
              {stepper(
                t("routines.task.unitLabel"),
                ids.interval,
                state.everyInterval,
                ROUTINE_INTERVAL_LIMITS[state.everyUnit],
                props.onEveryIntervalChange,
              )}
            </View>
            <SegmentedControl
              accessibilityLabel={t("routines.task.unitLabel")}
              onChange={(value) => props.onEveryUnitChange(value as EveryUnit)}
              options={UNITS.map((unit) => ({
                label: t(unit.key),
                testID: `${ids.unit}-${unit.value}`,
                value: unit.value,
              }))}
              testID={ids.unit}
              value={state.everyUnit}
            />
          </View>
        );
      case "once":
        return (
          <DateField
            label={t("routines.task.date")}
            onChange={props.onOnceDateChange}
            testID={ids.onceDate}
            value={toPickerDate(state.startDate)}
          />
        );
      case "timesPerWeek":
        return (
          <View style={row}>
            {stepper(
              t("routines.task.frequency.timesPerWeek"),
              ids.times,
              state.times,
              ROUTINE_MAX_TIMES_PER_WEEK,
              props.onTimesChange,
            )}
            <Text.Body value={t("routines.task.timesSuffix")} />
          </View>
        );
      case "weekdays":
        return (
          <View style={{ gap: spacing.sm }}>
            <WeekdayPicker
              onChange={props.onWeekdaysChange}
              options={DAYS.map((day) => ({
                accessibilityLabel: t(
                  `routines.weekday.long.${day}` as TranslationKeys,
                ),
                label: t(`routines.weekday.initial.${day}` as TranslationKeys),
                testID: ids.weekday(day),
                value: day,
              }))}
              value={state.weekdays}
            />
            <View style={row}>
              <Text.Body value={t("routines.task.repeatEvery")} />
              {stepper(
                t("routines.task.unit.week"),
                ids.weeks,
                state.weeks,
                ROUTINE_INTERVAL_LIMITS.WEEK,
                props.onWeeksChange,
              )}
              <Text.Body value={t("routines.task.unit.week")} />
            </View>
          </View>
        );
    }
  }

  const kind = renderKind();

  return kind ? (
    <Card padding="md" variant="raised">
      {kind}
    </Card>
  ) : null;
}

export default FrequencyFields;
