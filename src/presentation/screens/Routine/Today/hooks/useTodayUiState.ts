import { useState } from "react";

import { asyncStorage } from "@infrastructure/storage";

export type TodayGroup = "PERIOD" | "PERSON" | "ROOM";

export interface TodayUiState {
  group: TodayGroup;
  onlyMine: boolean;
}

const DEFAULT_UI: TodayUiState = { group: "PERIOD", onlyMine: false };

// Spec 174 FR 20, 22: the grouping and "Only mine" are remembered per user on the device; a corrupt value is ignored.
export function readTodayUiState(userId: string): TodayUiState {
  try {
    const parsed = JSON.parse(
      asyncStorage.getString(todayUiStorageKey(userId)) ?? "",
    ) as Partial<TodayUiState>;

    return {
      group: groupOf(parsed.group),
      onlyMine: parsed.onlyMine === true,
    };
  } catch {
    return DEFAULT_UI;
  }
}

export function todayUiStorageKey(userId: string): string {
  return `routines.today.ui.${userId}`;
}

// Spec 185 FR 5: "ROOM" is a stored grouping too; anything else is the default.
function groupOf(value: unknown): TodayGroup {
  return value === "PERSON" || value === "ROOM" ? value : "PERIOD";
}

function useTodayUiState(userId: string) {
  const [state, setState] = useState<TodayUiState>(() =>
    userId ? readTodayUiState(userId) : DEFAULT_UI,
  );

  function update(next: TodayUiState) {
    setState(next);

    if (userId) {
      asyncStorage.setString(todayUiStorageKey(userId), JSON.stringify(next));
    }
  }

  return {
    group: state.group,
    onlyMine: state.onlyMine,
    setGroup: (group: TodayGroup) => update({ ...state, group }),
    setOnlyMine: (onlyMine: boolean) => update({ ...state, onlyMine }),
  };
}

export default useTodayUiState;
