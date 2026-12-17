import { Toast } from "@components";
import { useTranslation } from "@presentation/i18n";

import { InboxToast as InboxToastState } from "../hooks";
import inboxScreenTestIds from "../testIds";

interface Props {
  onHide: () => void;
  onUndo: () => void;
  toast?: InboxToastState;
}

// Spec 165 FR 8: "Item discarded" with Undo (5 s) after a discard, and the short error/restored confirmations.
function InboxToast({ onHide, onUndo, toast }: Props) {
  const { t } = useTranslation();

  return (
    <Toast
      actionLabel={toast?.undoable ? t("financial.inbox.undo") : undefined}
      actionTestID={inboxScreenTestIds.toastUndo}
      durationMs={toast?.durationMs}
      message={toast ? t(toast.messageKey, toast.params) : ""}
      onAction={toast?.undoable ? onUndo : undefined}
      onHide={onHide}
      testID={inboxScreenTestIds.toast}
      visible={!!toast}
    />
  );
}

export default InboxToast;
