import { Toast } from "@components";
import { useTranslation } from "@presentation/i18n";
import {
  BALANCE_TOAST_MS,
  BalanceToast as ToastState,
} from "@screens/Routine/Balance/hooks/useApplySuggestion";
import routineTestIds from "@screens/Routine/testIds";

export interface BalanceToastProps {
  // Distance from the bottom: above the bottom bar on the phone.
  bottom?: number;
  onHide: () => void;
  toast: null | ToastState;
}

const ids = routineTestIds.balance;

// Spec 176 FR 9: "<Task> is now assigned to <name>." with "Undo" (`role=status`); the stale notice has no action.
function BalanceToast(props: BalanceToastProps) {
  const { t } = useTranslation();
  const toast = props.toast;
  const undo = toast?.undo;

  return (
    <Toast
      actionLabel={t("routines.balance.undo")}
      actionTestID={ids.toastUndo}
      bottom={props.bottom}
      durationMs={BALANCE_TOAST_MS}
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
      testID={ids.toast}
      visible={toast !== null}
    />
  );
}

export default BalanceToast;
