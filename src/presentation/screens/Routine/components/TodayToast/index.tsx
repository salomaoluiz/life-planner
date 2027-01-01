import { Toast } from "@components";
import { useTranslation } from "@presentation/i18n";
import openTransactionModal from "@screens/Financial/Transactions/pending/openTransactionModal";
import ExpenseUndoPaidDialog from "@screens/Routine/components/ExpenseUndoPaidDialog";
import {
  TOAST_DURATION_MS,
  TodayToast as ToastState,
} from "@screens/Routine/hooks/useOccurrenceMutations";
import routineTestIds from "@screens/Routine/testIds";

export interface TodayToastProps {
  // Distance from the bottom: above the bottom bar on the phone.
  bottom?: number;
  // Spec 186: the phone toast of a mark that touched the stock is the compact one.
  compact?: boolean;
  onHide: () => void;
  // Spec 179: the Overdue screen has its own ids (`routines.overdue.toast`); Today is the default.
  testIDs?: { toast: string; undo: string };
  toast: null | ToastState;
}

const ids = routineTestIds.today;

// Spec 174 FR 28: "<Task> done" with "Undo" for 5 seconds (bottom, `role=status`).
function TodayToast(props: TodayToastProps) {
  const { t } = useTranslation();
  const toast = props.toast;
  const undo = toast?.undo;

  // Spec 188 FR 10: an undo refused because the expense is paid shows its dialog instead of a toast.
  if (toast?.paidRowId) {
    const rowId = toast.paidRowId;

    return (
      <ExpenseUndoPaidDialog
        onClose={props.onHide}
        onOpenExpense={() => {
          props.onHide();
          openTransactionModal({ id: rowId });
        }}
        visible
      />
    );
  }

  return (
    <Toast
      actionLabel={t("routines.today.undo")}
      actionTestID={props.testIDs?.undo ?? ids.toastUndo}
      bottom={props.bottom}
      durationMs={toast?.durationMs ?? TOAST_DURATION_MS}
      hint={toast?.hint}
      icon={undo ? "check" : "information-outline"}
      key={toast?.id}
      message={toast?.message ?? ""}
      onAction={
        undo
          ? () => {
              props.onHide();
              undo();
            }
          : undefined
      }
      onHide={props.onHide}
      testID={props.testIDs?.toast ?? ids.toast}
      variant={variantOf(toast, props.compact)}
      visible={toast !== null}
    />
  );
}

// Spec 186 FR 18: a toast about the stock is the dark stock toast; every other one keeps the default look.
function variantOf(toast: null | ToastState, compact?: boolean) {
  if (!toast?.stock) {
    return undefined;
  }

  return compact ? "stockCompact" : "stock";
}

export default TodayToast;
