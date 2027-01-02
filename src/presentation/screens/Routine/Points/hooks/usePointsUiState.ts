import { useState } from "react";

import { asyncStorage } from "@infrastructure/storage";

export function pointsUiStorageKey(userId: string): string {
  return `routines.points.ui.${userId}`;
}

// Spec 189 FR 22: the family chip is remembered per user on the device (as Split); a corrupt value is ignored.
export function readPointsFamilyId(userId: string): string {
  try {
    const parsed = JSON.parse(
      asyncStorage.getString(pointsUiStorageKey(userId)) ?? "",
    ) as { familyId?: unknown };

    return typeof parsed.familyId === "string" ? parsed.familyId : "";
  } catch {
    return "";
  }
}

function usePointsUiState(userId: string) {
  const [familyId, setFamilyId] = useState<string>(() =>
    userId ? readPointsFamilyId(userId) : "",
  );

  return {
    familyId,
    setFamilyId: (id: string) => {
      setFamilyId(id);

      if (userId) {
        asyncStorage.setString(
          pointsUiStorageKey(userId),
          JSON.stringify({ familyId: id }),
        );
      }
    },
  };
}

export default usePointsUiState;
