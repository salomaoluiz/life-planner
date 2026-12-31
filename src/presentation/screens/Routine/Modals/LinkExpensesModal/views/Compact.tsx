import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  SelectField,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import CandidateList from "../components/CandidateList";
import SubmitError from "../components/SubmitError";
import { LinkExpensesVM } from "../hooks";

const ids = routineTestIds.linkExpenses;

// Spec 187 FR 3-5 (artboard "Celular · Gastos", the "Ligar gastos" sheet): a sheet of radius 22 22 0 0 with the search, the
// suggestions, the list, the task select and a full width 48 px "Link N expenses" in the sticky footer.
function Compact({ vm }: AdaptiveViewProps<LinkExpensesVM>) {
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.selectedCount === 0}
          fullWidth
          label={vm.confirmLabel}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size="dialog"
          strong
          testID={ids.confirm}
        />
      }
      frame="linkExpenses"
      onClose={vm.onCancel}
      presentation="inline"
      testID={ids.screen}
      title={vm.sheetTitle}
      visible
    >
      <SubmitError vm={vm} />
      <CandidateList compact vm={vm} />
      <SelectField
        closeLabel={t("common.actions.close")}
        label={t("routines.linkExpenses.task")}
        onChange={vm.onTaskChange}
        options={vm.taskOptions}
        sheetTitle={t("routines.linkExpenses.task")}
        testID={ids.task}
        value={vm.taskId}
      />
    </BottomSheet>
  );
}

export default Compact;
