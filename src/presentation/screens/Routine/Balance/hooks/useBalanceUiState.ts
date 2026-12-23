import { useState } from "react";

import { asyncStorage } from "@infrastructure/storage";

export function balanceUiStorageKey(userId: string): string {
  return `routines.balance.ui.${userId}`;
}

// Spec 176 plan decision 12: the family chip is remembered per user on the device; a corrupt value is ignored.
export function readBalanceFamilyId(userId: string): string {
  try {
    const parsed = JSON.parse(
      asyncStorage.getString(balanceUiStorageKey(userId)) ?? "",
    ) as { familyId?: unknown };

    return typeof parsed.familyId === "string" ? parsed.familyId : "";
  } catch {
    return "";
  }
}

function useBalanceUiState(userId: string) {
  const [familyId, setFamilyId] = useState<string>(() =>
    userId ? readBalanceFamilyId(userId) : "",
  );

  return {
    familyId,
    setFamilyId: (id: string) => {
      setFamilyId(id);

      if (userId) {
        asyncStorage.setString(
          balanceUiStorageKey(userId),
          JSON.stringify({ familyId: id }),
        );
      }
    },
  };
}

export default useBalanceUiState;
