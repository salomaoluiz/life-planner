import { useState } from "react";

import { RoutineReportKind } from "@domain/entities/routine/RoutineEntities";
import { asyncStorage } from "@infrastructure/storage";

export const SUMMARY_ALL = "ALL";

export function readSummaryKind(userId: string): RoutineReportKind {
  return readString(summaryKindKey(userId)) === "MONTH" ? "MONTH" : "WEEK";
}

export function readSummaryOwner(userId: string): string {
  return readString(summaryOwnerKey(userId)) || SUMMARY_ALL;
}

export function summaryKindKey(userId: string): string {
  return `routines.summary.kind.${userId}`;
}

export function summaryOwnerKey(userId: string): string {
  return `routines.summary.owner.${userId}`;
}

function readString(key: string): string {
  try {
    return asyncStorage.getString(key) ?? "";
  } catch {
    return "";
  }
}

// Spec 183 FR 2-3: the kind and the owner chip are remembered per user on the device (a corrupt or missing value falls
// back to Week and All); the period itself is never stored. A deep link seeds the first values (`seed`).
function useSummaryUiState(
  userId: string,
  seed: { kind?: RoutineReportKind; ownerId?: string } = {},
) {
  const [kind, setKind] = useState<RoutineReportKind>(
    () => seed.kind ?? (userId ? readSummaryKind(userId) : "WEEK"),
  );
  const [ownerId, setOwnerId] = useState<string>(
    () => seed.ownerId ?? (userId ? readSummaryOwner(userId) : SUMMARY_ALL),
  );

  function write(key: string, value: string) {
    if (!userId) {
      return;
    }

    try {
      asyncStorage.setString(key, value);
    } catch {
      // The device storage is a convenience: the choice still holds for this session.
    }
  }

  return {
    kind,
    ownerId,
    setKind: (next: RoutineReportKind) => {
      setKind(next);
      write(summaryKindKey(userId), next);
    },
    setOwnerId: (next: string) => {
      setOwnerId(next);
      write(summaryOwnerKey(userId), next);
    },
  };
}

export default useSummaryUiState;
