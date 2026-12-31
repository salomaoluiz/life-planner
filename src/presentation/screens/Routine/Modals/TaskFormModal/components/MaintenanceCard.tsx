import { Button, SwitchCard, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface MaintenanceCardProps {
  // The owner stored a choice (the "Back to automatic" link shows).
  chosen: boolean;
  compact: boolean;
  onAutomatic: () => void;
  onToggle: (value: boolean) => void;
  // The effective value: the choice, or what the rule says for this frequency and mode.
  value: boolean;
}

const ids = routineTestIds.taskForm;

// Spec 185 FR 18-19 (artboards "Web · Tarefa", "Celular · Tarefa"): "Maintenance": the switch shows the effective value; touching
// it stores the choice, and "Back to automatic" drops it.
function MaintenanceCard(props: MaintenanceCardProps) {
  const { t } = useTranslation();
  const { colors } = useKitTheme();

  return (
    <SwitchCard
      body={t("routines.task.maintenance.body")}
      compact={props.compact}
      onToggle={props.onToggle}
      testID={ids.maintenance}
      title={t("routines.task.maintenance.title")}
      value={props.value}
    >
      {props.chosen ? (
        <Button.Ghost
          inline
          label={t("routines.task.maintenance.auto")}
          onPress={props.onAutomatic}
          size="adjust"
          strong
          testID={ids.maintenanceAuto}
        />
      ) : (
        <Text.Caption
          color={colors.textSecondary}
          size={12}
          value={t("routines.task.maintenance.autoHint")}
          weight="600"
        />
      )}
    </SwitchCard>
  );
}

export default MaintenanceCard;
