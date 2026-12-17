import { useEffect, useState } from "react";

import { copyText } from "@infrastructure/clipboard";
import {
  clearPendingCreatedToken,
  getPendingCreatedToken,
} from "@screens/Integrations/modals/createdTokenStore";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type TokenCreatedVM = ReturnType<typeof useTokenCreatedViewModel>;

export default useTokenCreatedViewModel;

// Spec 165 F5: the raw token is shown once, copied through the system clipboard and dropped from memory on close.
function useTokenCreatedViewModel() {
  const { closeModal } = useModalNavigation();
  const [created] = useState(() => getPendingCreatedToken());
  const [copied, setCopied] = useState(false);

  useEffect(
    () => () => {
      clearPendingCreatedToken();
    },
    [],
  );

  async function onCopy() {
    if (!created?.token) {
      return;
    }
    await copyText(created.token);
    setCopied(true);
  }

  function onClose() {
    clearPendingCreatedToken();
    closeModal();
  }

  return {
    copied,
    hasToken: !!created?.token,
    onClose,
    onCopy,
    token: created?.token ?? "",
  };
}
