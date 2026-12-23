import { View } from "react-native";

import { ChipGroup, SegmentedControl, Text, TextField } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import {
  ROUTINE_DAY_PERIODS,
  RoutineDayPeriod,
} from "@domain/entities/routine/RoutineEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import routineTestIds from "@screens/Routine/testIds";

import { TimeChoice } from "../models/taskFormMapping";

export interface TimeOfDayFieldProps {
  choice: TimeChoice;
  error: boolean;
  onChoiceChange: (choice: TimeChoice) => void;
  onPeriodChange: (period: RoutineDayPeriod) => void;
  onTimeChange: (text: string) => void;
  period: RoutineDayPeriod;
  time: string;
}

const PERIOD_LABELS: Record<RoutineDayPeriod, TranslationKeys> = {
  AFTERNOON: "routines.task.period.afternoon",
  EVENING: "routines.task.period.evening",
  MORNING: "routines.task.period.morning",
};

// Spec 173 FR 11, 27: Time | Period | Any time, and the field of the chosen kind.
function TimeOfDayField(props: TimeOfDayFieldProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const ids = routineTestIds.task;

  function renderField() {
    if (props.choice === "exact") {
      return (
        <TextField
          error={props.error ? t("routines.task.time.field") : undefined}
          keyboardType="number-pad"
          label={t("routines.task.time.field")}
          maxLength={5}
          onChangeText={props.onTimeChange}
          placeholder="20:00"
          testID={ids.time}
          value={props.time}
        />
      );
    }

    if (props.choice === "period") {
      return (
        <ChipGroup
          mode="single"
          onChange={(value) => props.onPeriodChange(value as RoutineDayPeriod)}
          options={ROUTINE_DAY_PERIODS.map((period) => ({
            label: t(PERIOD_LABELS[period]),
            testID: ids.period(period),
            value: period,
          }))}
          value={props.period}
        />
      );
    }

    return <Text.Caption tone="secondary" value={t("routines.task.anyHint")} />;
  }

  return (
    <View style={{ gap: spacing.xs }}>
      <Text.Caption tone="secondary" value={t("routines.task.time.label")} />
      <SegmentedControl
        accessibilityLabel={t("routines.task.time.label")}
        onChange={(value) => props.onChoiceChange(value as TimeChoice)}
        options={[
          {
            label: t("routines.task.time.exact"),
            testID: ids.timeExact,
            value: "exact",
          },
          {
            label: t("routines.task.time.period"),
            testID: ids.timePeriod,
            value: "period",
          },
          {
            label: t("routines.task.time.any"),
            testID: ids.timeAny,
            value: "any",
          },
        ]}
        value={props.choice}
      />
      {renderField()}
    </View>
  );
}

export default TimeOfDayField;
