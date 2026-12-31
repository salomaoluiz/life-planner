import { View } from "react-native";

import { DateField } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { toPickerDate } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

export interface DateRangeFieldsProps {
  endDate: string;
  error: boolean;
  // Spec 185: "Starts on" lives in the "Count from the last time done" card, so only "Ends on" shows here.
  hideStart?: boolean;
  onEndChange: (date?: Date) => void;
  onStartChange: (date?: Date) => void;
  startDate: string;
}

// Spec 173 FR 9, 27: "Starts on" (default today) and "Ends on (optional)", side by side.
function DateRangeFields(props: DateRangeFieldsProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const ids = routineTestIds.task;

  return (
    <View style={{ flexDirection: "row", gap: spacing.sm }}>
      {props.hideStart ? null : (
        <View style={{ flex: 1 }}>
          <DateField
            error={
              props.error && !props.hideStart
                ? t("routines.errors.TASK_DATES_INVALID")
                : undefined
            }
            label={t("routines.task.start")}
            onChange={props.onStartChange}
            testID={ids.start}
            value={props.startDate ? toPickerDate(props.startDate) : undefined}
          />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <DateField
          clearable
          clearLabel={t("common.actions.clear")}
          error={
            props.error && props.hideStart
              ? t("routines.errors.TASK_DATES_INVALID")
              : undefined
          }
          label={t("routines.task.end")}
          minDate={props.startDate ? toPickerDate(props.startDate) : undefined}
          onChange={props.onEndChange}
          testID={ids.end}
          value={props.endDate ? toPickerDate(props.endDate) : undefined}
        />
      </View>
    </View>
  );
}

export default DateRangeFields;
