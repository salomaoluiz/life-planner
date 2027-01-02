import {
  RoutineDay,
  RoutineOccurrence,
  RoutineOverdue,
  RoutineWeek,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineOccurrenceGoal } from "@domain/entities/routine/RoutineGoalEntities";
import { RoutineHome } from "@domain/entities/routine/RoutineHomeEntities";

// `delta` moves the total by an amount (an optimistic tap); `total` sets it (the day the API answered).
export type GoalChange = { delta: number } | { total: number };

export interface GoalTarget {
  dueDate: string;
  taskId: string;
}

// Spec 191 FR 16: the total after `delta` more (or fewer), in hundredths so 0.1 + 0.2 never drifts; never below zero.
export function addToGoalTotal(total: number, delta: number): number {
  return Math.max(0, Math.round((total + delta) * 100) / 100);
}

export function goalOnDay(
  day: RoutineDay,
  target: GoalTarget,
  change: GoalChange,
  today: string,
): RoutineDay {
  return {
    ...day,
    items: patchList(day.items, target, change, today),
    previous: patchList(day.previous, target, change, today),
    upcoming: patchList(day.upcoming, target, change, today),
    weekGoals: patchList(day.weekGoals, target, change, today),
  };
}

export function goalOnHome(
  home: RoutineHome,
  target: GoalTarget,
  change: GoalChange,
): RoutineHome {
  return {
    ...home,
    pending: home.pending.map((row) =>
      row.taskId === target.taskId && row.dueDate === target.dueDate && row.goal
        ? { ...row, goal: patchGoal(row.goal, change) }
        : row,
    ),
  };
}

export function goalOnOverdue(
  overdue: RoutineOverdue,
  target: GoalTarget,
  change: GoalChange,
  today: string,
): RoutineOverdue {
  return {
    ...overdue,
    missed: patchList(overdue.missed, target, change, today),
    overdue: patchList(overdue.overdue, target, change, today),
  };
}

export function goalOnWeek(
  week: RoutineWeek,
  target: GoalTarget,
  change: GoalChange,
  today: string,
): RoutineWeek {
  return { ...week, items: patchList(week.items, target, change, today) };
}

// Spec 191 F2: the optimistic change of an occurrence. The total moves; reaching the goal gives the done look (`DONE`), and
// falling below it gives the open look back (pending today or later, overdue before today). The real mark and the real
// state come with the refetch that follows every write.
export function goalPatch<T extends RoutineOccurrence>(
  occurrence: T,
  change: GoalChange,
  today: string,
): T {
  const { goal } = occurrence;

  if (!goal) {
    return occurrence;
  }

  const next = patchGoal(goal, change);

  if (occurrence.state === "SKIPPED") {
    return { ...occurrence, goal: next };
  }

  if (next.total >= next.goal) {
    return { ...occurrence, goal: next, state: "DONE" };
  }

  if (occurrence.state === "DONE" && occurrence.mark?.status !== "DONE") {
    return {
      ...occurrence,
      goal: next,
      state: occurrence.dueDate < today ? "OVERDUE" : "PENDING",
    };
  }

  return { ...occurrence, goal: next };
}

function patchGoal(
  goal: RoutineOccurrenceGoal,
  change: GoalChange,
): RoutineOccurrenceGoal {
  return {
    ...goal,
    total:
      "total" in change
        ? addToGoalTotal(change.total, 0)
        : addToGoalTotal(goal.total, change.delta),
  };
}

function patchList<T extends RoutineOccurrence>(
  list: T[],
  target: GoalTarget,
  change: GoalChange,
  today: string,
): T[] {
  return list.map((item) =>
    item.taskId === target.taskId && item.dueDate === target.dueDate
      ? goalPatch(item, change, today)
      : item,
  );
}
