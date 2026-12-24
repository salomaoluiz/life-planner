import {
  RoutineHomePending,
  RoutineHomeWeekGoal,
} from "@domain/entities/routine/RoutineHomeEntities";

import { nameKey } from "./groupRoutineDay";

// Spec 181 FR 6 and FR 12: mirror of the API `RoutineHomeOrder`. The row state is the one the client recomputed.
export type HomeOrderRow = Pick<
  RoutineHomePending,
  "name" | "taskId" | "time"
> & {
  state: "OVERDUE" | "PENDING";
};

const PERIOD_RANK: Record<string, number> = {
  AFTERNOON: 1,
  EVENING: 2,
  MORNING: 0,
};

// Overdue first, then EXACT by time, then period (morning to evening), then "any time"; ties by name then id.
export function compareHomePending(a: HomeOrderRow, b: HomeOrderRow): number {
  return (
    rank(a) - rank(b) ||
    sortKey(a).localeCompare(sortKey(b)) ||
    nameKey(a.name).localeCompare(nameKey(b.name)) ||
    a.taskId.localeCompare(b.taskId)
  );
}

// The lowest `done / target` first, then name, then id.
export function compareHomeWeekGoals(
  a: Pick<RoutineHomeWeekGoal, "done" | "name" | "target" | "taskId">,
  b: Pick<RoutineHomeWeekGoal, "done" | "name" | "target" | "taskId">,
): number {
  return (
    ratio(a) - ratio(b) ||
    nameKey(a.name).localeCompare(nameKey(b.name)) ||
    a.taskId.localeCompare(b.taskId)
  );
}

function rank(row: HomeOrderRow): number {
  return row.state === "OVERDUE" ? 0 : 1;
}

function ratio(goal: { done: number; target: number }): number {
  return goal.target > 0 ? goal.done / goal.target : 1;
}

function sortKey(row: HomeOrderRow): string {
  const time = row.time;

  if (time.kind === "EXACT") {
    return `0-${time.time}`;
  }

  return time.kind === "PERIOD" ? `1-${PERIOD_RANK[time.period]}` : "2";
}
