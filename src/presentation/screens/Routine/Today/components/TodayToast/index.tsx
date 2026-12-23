import { Toast } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import {
  TOAST_DURATION_MS,
  TodayToast as ToastState,
} from "@screens/Routine/Today/hooks/useOccurrenceMutations";

export interface TodayToastProps {
  // Distance from the bottom: above the bottom bar on the phone.
  bottom?: number;
  onHide: () => void;
  toast: null | ToastState;
}

const ids = routineTestIds.today;

// Spec 174 FR 28: "<Task> done" with "Undo" for 5 seconds (bottom, `role=status`).
function TodayToast(props: TodayToastProps) {
  const { t } = useTranslation();
  const toast = props.toast;
  const undo = toast?.undo;

  return (
    <Toast
      actionLabel={t("routines.today.undo")}
      actionTestID={ids.toastUndo}
      bottom={props.bottom}
      durationMs={TOAST_DURATION_MS}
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

export default TodayToast;
