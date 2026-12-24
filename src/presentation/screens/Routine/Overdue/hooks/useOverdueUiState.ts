import { useState } from "react";

import { asyncStorage } from "@infrastructure/storage";

export interface OverdueUiState {
  // `all`, `mine`, `unassigned` or a user id.
  person: string;
}

const DEFAULT_UI: OverdueUiState = { person: "all" };

export function overdueUiStorageKey(userId: string): string {
  return `routines.overdue.ui.${userId}`;
}

// Spec 179 FR 13: the chosen person chip is remembered per user on the device; a corrupt value is ignored.
export function readOverdueUiState(userId: string): OverdueUiState {
  try {
    const parsed = JSON.parse(
      asyncStorage.getString(overdueUiStorageKey(userId)) ?? "",
    ) as Partial<OverdueUiState>;

    return {
      person:
        typeof parsed.person === "string" && parsed.person
          ? parsed.person
          : "all",
    };
  } catch {
    return DEFAULT_UI;
  }
}

function useOverdueUiState(userId: string) {
  const [state, setState] = useState<OverdueUiState>(() =>
    userId ? readOverdueUiState(userId) : DEFAULT_UI,
  );

  function update(next: OverdueUiState) {
    setState(next);

    if (userId) {
      asyncStorage.setString(overdueUiStorageKey(userId), JSON.stringify(next));
    }
  }

  return {
    person: state.person,
    setPerson: (person: string) => update({ ...state, person }),
  };
}

export default useOverdueUiState;
