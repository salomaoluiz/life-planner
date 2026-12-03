import { router } from "expo-router";
import { useState } from "react";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

// Spec 138 FR 13: "Continuar fechamento" opens the wizard (the lock moves to this device with no question);
// "Assumir" asks first, then takes the other member's lock and opens the wizard at the draft step.
export function useClosingNotice(purchaseId: string) {
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  // The draft summary of the confirmation: read only while the sheet is open.
  const preview = useQuery({
    cacheKey: [useCases.getClosePreviewUseCase.uniqueName, purchaseId],
    enabled: confirming,
    fetch: async () =>
      useCases.getClosePreviewUseCase.execute({ id: purchaseId }),
    staleTime: 0,
  });

  function openWizard() {
    router.push(`/stock/purchase-close/${purchaseId}` as never);
  }

  async function confirmTakeOver() {
    try {
      await useCases.closingLockUseCase.execute({
        id: purchaseId,
        takeOver: true,
      });
      setConfirming(false);
      openWizard();
    } catch {
      setFailed(true);
    }
  }

  return {
    cancel: () => {
      setConfirming(false);
      setFailed(false);
    },
    confirming,
    confirmTakeOver,
    draft: preview.data?.draft,
    draftUpdatedAt: preview.data?.draftUpdatedAt,
    draftUpdatedBy: preview.data?.draftUpdatedBy,
    failed,
    openWizard,
    startTakeOver: () => setConfirming(true),
  };
}
