import ChangeExpenseTaskDialog from "@screens/Routine/components/ChangeExpenseTaskDialog";
import ExpenseScopeDialog from "@screens/Routine/components/ExpenseScopeDialog";

import { ExpensesTabVM } from "../hooks";

export interface ExpenseDialogsProps {
  vm: ExpensesTabVM;
}

// Spec 187 FR 12-13: the questions a write asks before it runs: the scope of a plan or series row (unlink and change task) and
// the new task. The change-task dialog opens after the scope one when both are needed.
function ExpenseDialogs({ vm }: ExpenseDialogsProps) {
  const pending = vm.pending;

  if (!pending) {
    return null;
  }

  return (
    <>
      <ExpenseScopeDialog
        groupType={pending.row.item.groupType}
        kind={pending.kind}
        loading={vm.isSaving}
        onCancel={vm.onDialogCancel}
        onConfirm={vm.onScopeConfirm}
        visible={vm.dialog === "scope"}
      />
      <ChangeExpenseTaskDialog
        current={pending.row.item.taskId ?? null}
        loading={vm.isSaving}
        onCancel={vm.onDialogCancel}
        onConfirm={vm.onTaskConfirm}
        tasks={vm.tasks}
        visible={vm.dialog === "task"}
      />
    </>
  );
}

export default ExpenseDialogs;
