import {
  HOME_ROWS,
  RoutineHomePending,
} from "@domain/entities/routine/RoutineHomeEntities";

import { compareHomePending } from "./routineHomeOrder";
import { RoutineClock, routineOccurrenceState } from "./routineOccurrence";

// Spec 181 FR 6, FR 9, FR 10 and FR 20: the rows the card shows. The state of each unmarked row is recomputed with the
// client clock (so a task turns overdue and moves up without a request); a lingering (struck) row keeps its slot (its state is
// computed the same way, so it never jumps).
export interface HomeRow {
  row: RoutineHomePending;
  struck: boolean;
}

export interface HomeRows {
  moreCount: number;
  rows: HomeRow[];
}

export function homeRowKey(
  row: Pick<RoutineHomePending, "dueDate" | "taskId">,
) {
  return `${row.taskId}|${row.dueDate}`;
}

export function routineHomeRows(input: {
  clock: RoutineClock;
  // The unmarked rows of the cache (a ticked row was already taken out of it).
  pending: RoutineHomePending[];
  // The server count of unmarked pending rows (the cache patch already took the ticked ones out).
  pendingTotal: number;
  struck: RoutineHomePending[];
}): HomeRows {
  // A refetch that lands before the write finished still lists the ticked row: it must not appear twice.
  const lingeringKeys = new Set(input.struck.map(homeRowKey));
  const unmarked = input.pending.filter(
    (row) => !lingeringKeys.has(homeRowKey(row)),
  );
  const stale = input.pending.length - unmarked.length;
  function withState(row: RoutineHomePending): RoutineHomePending {
    return {
      ...row,
      state:
        routineOccurrenceState({
          clock: input.clock,
          dueDate: row.dueDate,
          mark: null,
          time: row.time,
        }) === "PENDING"
          ? "PENDING"
          : "OVERDUE",
    };
  }
  const open: HomeRow[] = unmarked.map((row) => ({
    row: withState(row),
    struck: false,
  }));
  // The ticked row keeps its slot: its state is computed as if it were still open, so it never jumps while it lingers.
  const lingering: HomeRow[] = input.struck.map((row) => ({
    row: withState(row),
    struck: true,
  }));
  const shown = [...open, ...lingering]
    .sort((a, b) => compareHomePending(a.row, b.row))
    .slice(0, HOME_ROWS);
  const shownOpen = shown.filter((item) => !item.struck).length;

  return {
    moreCount: Math.max(0, input.pendingTotal - stale - shownOpen),
    rows: shown,
  };
}
