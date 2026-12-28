import { useEffect, useState } from "react";

import { BottomSheet, Button, SelectField } from "@components";
import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import { useTranslation } from "@presentation/i18n";
import { NO_TASK, taskOptions } from "@screens/Routine/models/expenseTasks";
import routineTestIds from "@screens/Routine/testIds";

export interface ChangeExpenseTaskDialogProps {
  // The task the rows have now (null = routine only).
  current: null | string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (taskId: null | string) => void;
  tasks: Pick<RoutineTask, "archivedAt" | "id" | "name">[];
  visible: boolean;
}

const ids = routineTestIds.expenses.changeTask;

// Spec 187 FR 13: "Change task" of a linked expense: a select with "Routine only" and the active tasks of the routine, and a confirm
// that stays off while the choice is the task the rows already have.
function ChangeExpenseTaskDialog(props: ChangeExpenseTaskDialogProps) {
  const { t } = useTranslation();
  const [value, setValue] = useState(props.current ?? NO_TASK);

  useEffect(() => {
    if (props.visible) {
      setValue(props.current ?? NO_TASK);
    }
  }, [props.visible, props.current]);

  if (!props.visible) {
    return null;
  }

  return (
    <BottomSheet
      closeLabel={t("routines.expenses.changeTask.cancel")}
      footer={
        <Button.Primary
          disabled={value === (props.current ?? NO_TASK)}
          fullWidth
          label={t("routines.expenses.changeTask.confirm")}
          loading={props.loading}
          onPress={() => props.onConfirm(value === NO_TASK ? null : value)}
          size="lg"
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("routines.expenses.changeTask.cancel")}
          onPress={props.onCancel}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={props.onCancel}
      testID={ids.dialog}
      title={t("routines.expenses.changeTask.title")}
      visible
    >
      <SelectField
        closeLabel={t("routines.expenses.changeTask.cancel")}
        label={t("routines.expenses.changeTask.select")}
        onChange={setValue}
        options={taskOptions(props.tasks, t("routines.expenses.noTask"))}
        sheetTitle={t("routines.expenses.changeTask.select")}
        testID={ids.select}
        value={value}
      />
    </BottomSheet>
  );
}

export default ChangeExpenseTaskDialog;
