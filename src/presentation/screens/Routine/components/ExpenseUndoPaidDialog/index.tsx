import { BottomSheet, Button, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface ExpenseUndoPaidDialogProps {
  onClose: () => void;
  onOpenExpense: () => void;
  visible: boolean;
}

const ids = routineTestIds.expensePlan;

// Spec 188 FR 10 (artboard "Web · Estados", "Desfazer recusado"): the undo of a DONE mark was refused because its expense is
// already paid (the mark stays). "Open expense" goes to the row; "Close" only closes.
function ExpenseUndoPaidDialog(props: ExpenseUndoPaidDialogProps) {
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("routines.expensePlan.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("routines.expensePlan.openExpense")}
          onPress={props.onOpenExpense}
          size="lg"
          testID={ids.undoPaidOpen}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("routines.expensePlan.close")}
          onPress={props.onClose}
          size="lg"
          testID={ids.undoPaidClose}
        />
      }
      onClose={props.onClose}
      presentation="inline"
      testID={ids.undoPaid}
      title={t("routines.expensePlan.undoPaidTitle")}
      visible={props.visible}
    >
      <Text.Body
        testID={`${ids.undoPaid}.message`}
        tone="secondary"
        value={t("routines.expensePlan.undoPaid")}
      />
    </BottomSheet>
  );
}

export default ExpenseUndoPaidDialog;
