import { FieldShell, SegmentedControl } from "@components";
import { RoutineAssignmentMode } from "@domain/entities/routine/RoutineEntities";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface AssignModeSwitchProps {
  // A one-time task has no rotation: the switch is inert and says why.
  disabledReason?: "ONCE" | null;
  onChange: (mode: RoutineAssignmentMode) => void;
  value: RoutineAssignmentMode;
}

const ids = routineTestIds.taskForm;

// Spec 175 FR 16: "People | Rotation", the way a family task is assigned. Family routines only.
function AssignModeSwitch({
  disabledReason,
  onChange,
  value,
}: AssignModeSwitchProps) {
  const { t } = useTranslation();

  return (
    <FieldShell
      helper={
        disabledReason === "ONCE"
          ? t("routines.tasks.form.rotation.onceDisabled")
          : undefined
      }
      label={t("routines.task.assignees")}
    >
      <SegmentedControl
        accessibilityLabel={t("routines.tasks.form.assignMode.a11y")}
        disabled={disabledReason === "ONCE"}
        onChange={(mode) => onChange(mode as RoutineAssignmentMode)}
        options={[
          {
            label: t("routines.tasks.form.assignMode.people"),
            testID: ids.assignModeOption("ASSIGNEES"),
            value: "ASSIGNEES",
          },
          {
            label: t("routines.tasks.form.assignMode.rotation"),
            testID: ids.assignModeOption("ROTATION"),
            value: "ROTATION",
          },
        ]}
        testID={ids.assignMode}
        value={value}
      />
    </FieldShell>
  );
}

export default AssignModeSwitch;
