import { ChoiceTileGroup } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export type FrequencyChoice =
  | "daily"
  | "every"
  | "once"
  | "timesPerWeek"
  | "weekdays";

export interface FrequencyKindButtonsProps {
  // Spec 191: the kinds a quantity goal cannot use ("X times a week", "Once") while it is on.
  disabledKinds?: FrequencyChoice[];
  onChange: (kind: FrequencyChoice) => void;
  value: FrequencyChoice;
}

// Spec 173 FR 27: Every day, Days of the week, Every..., X times a week, Once (a 3-column grid of radio tiles).
function FrequencyKindButtons({
  disabledKinds = [],
  onChange,
  value,
}: FrequencyKindButtonsProps) {
  const { t } = useTranslation();
  const ids = routineTestIds.task;

  return (
    <ChoiceTileGroup
      columns={3}
      label={t("routines.task.frequency.label")}
      onChange={(kind) => onChange(kind as FrequencyChoice)}
      options={[
        {
          label: t("routines.task.frequency.daily"),
          testID: ids.frequencyDaily,
          value: "daily",
        },
        {
          label: t("routines.task.frequency.weekdays"),
          testID: ids.frequencyWeekdays,
          value: "weekdays",
        },
        {
          label: t("routines.task.frequency.every"),
          testID: ids.frequencyEvery,
          value: "every",
        },
        {
          disabled: disabledKinds.includes("timesPerWeek"),
          label: t("routines.task.frequency.timesPerWeek"),
          testID: ids.frequencyTimesPerWeek,
          value: "timesPerWeek",
        },
        {
          disabled: disabledKinds.includes("once"),
          label: t("routines.task.frequency.once"),
          testID: ids.frequencyOnce,
          value: "once",
        },
      ]}
      value={value}
    />
  );
}

export default FrequencyKindButtons;
