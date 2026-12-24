import {
  RoutineHome,
  RoutineHomePending,
} from "@domain/entities/routine/RoutineHomeEntities";

// Spec 181 FR 10: the optimistic change of the cached Home card. A tick takes the row out of the pending list and moves
// the counters; an undo puts it back. The next read from the API replaces all of it.
export function applyMarkToHome(
  home: RoutineHome,
  row: Pick<RoutineHomePending, "dueDate" | "taskId">,
): RoutineHome {
  return {
    ...home,
    pending: home.pending.filter((item) => !isRow(item, row)),
    pendingTotal: Math.max(0, home.pendingTotal - 1),
    summary: { ...home.summary, done: home.summary.done + 1 },
  };
}

export function applyUndoToHome(
  home: RoutineHome,
  row: RoutineHomePending,
): RoutineHome {
  const present = home.pending.some((item) => isRow(item, row));

  return {
    ...home,
    pending: present ? home.pending : [...home.pending, row],
    pendingTotal: home.pendingTotal + 1,
    summary: { ...home.summary, done: Math.max(0, home.summary.done - 1) },
  };
}

function isRow(
  a: Pick<RoutineHomePending, "dueDate" | "taskId">,
  b: Pick<RoutineHomePending, "dueDate" | "taskId">,
): boolean {
  return a.taskId === b.taskId && a.dueDate === b.dueDate;
}
