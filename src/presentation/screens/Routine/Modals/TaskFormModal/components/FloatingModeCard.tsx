import { View } from "react-native";

import { DateField, SwitchCard, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { toIsoDay, toPickerDate } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

export interface FloatingModeCardProps {
  compact: boolean;
  // The kind of repeat cannot count from the last time (a one-time task, a weekly goal): the switch is inert and says why.
  disabled: boolean;
  lastDoneBefore: string;
  lastDoneError: boolean;
  onLastDoneChange: (day: string) => void;
  onStartChange: (day: string) => void;
  onToggle: (value: boolean) => void;
  startDate: string;
  value: boolean;
}

const ids = routineTestIds.taskForm;

// Spec 185 FR 10, 14 (artboards "Web · Tarefa", "Celular · Tarefa"): "Count from the last time done": the switch, and under it
// "Last time done on (optional)" when it is on, or "Starts on" when it is off (the phone keeps its schedule line).
function FloatingModeCard(props: FloatingModeCardProps) {
  const { t } = useTranslation();
  const { colors } = useKitTheme();

  function hint(text: string) {
    return (
      <Text.Caption
        color={colors.textSecondary}
        size={12}
        value={text}
        weight="600"
      />
    );
  }

  function renderFields() {
    if (props.disabled) {
      return null;
    }

    if (props.value) {
      return (
        <View style={{ gap: 6 }}>
          <DateField
            clearable
            clearLabel={t("common.actions.clear")}
            error={
              props.lastDoneError
                ? t("routines.errors.LAST_DONE_INVALID")
                : undefined
            }
            label={t("routines.task.fromLastDone.lastDoneBefore")}
            maxDate={new Date()}
            onChange={(date) =>
              props.onLastDoneChange(date ? toIsoDay(date) : "")
            }
            testID={ids.lastDoneBefore}
            value={
              props.lastDoneBefore
                ? toPickerDate(props.lastDoneBefore)
                : undefined
            }
          />
          {hint(t("routines.task.fromLastDone.hint"))}
        </View>
      );
    }

    if (props.compact) {
      return null;
    }

    return (
      <View style={{ gap: 6 }}>
        <DateField
          label={t("routines.task.fromLastDone.startsOn")}
          onChange={(date) => date && props.onStartChange(toIsoDay(date))}
          testID={ids.startsOn}
          value={toPickerDate(props.startDate)}
        />
        {hint(t("routines.task.fromLastDone.startsOnHint"))}
      </View>
    );
  }

  return (
    <SwitchCard
      body={t("routines.task.fromLastDone.body")}
      compact={props.compact}
      disabled={props.disabled}
      disabledReason={t("routines.task.fromLastDone.disabled")}
      onToggle={props.onToggle}
      testID={ids.fromLastDone}
      title={t("routines.task.fromLastDone.title")}
      value={props.value}
    >
      {renderFields()}
    </SwitchCard>
  );
}

export default FloatingModeCard;
