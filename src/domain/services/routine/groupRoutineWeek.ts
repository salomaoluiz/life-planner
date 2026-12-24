import {
  ROUTINE_MARK_WINDOW_DAYS,
  RoutineOccurrenceState,
  RoutineWeek,
  RoutineWeekGoal,
  RoutineWeekItem,
  RoutineWeekPersonKind,
} from "@domain/entities/routine/RoutineEntities";

import { byOrder } from "./groupRoutineDay";
import { RoutineClock, routineEffectiveState } from "./routineOccurrence";
import { addDays } from "./routineSchedule";

export interface GroupRoutineWeekInput {
  clock: RoutineClock;
  // Routines kept by the client filter; empty = every routine.
  filterRoutineIds: string[];
  // The owner chip: a family id keeps that family's routines, the user id the personal ones.
  ownerId?: string;
  week: RoutineWeek;
}

export interface WeekDayTotal {
  date: string;
  done: number;
  hasOverdue: boolean;
  isToday: boolean;
  total: number;
}

export interface WeekGoalUI {
  done: number;
  name: string;
  routineId: string;
  target: number;
  taskId: string;
}

export interface WeekGrid {
  days: WeekDayTotal[];
  hasItems: boolean;
  rows: WeekRow[];
}

export interface WeekRow {
  cells: Record<string, RoutineWeekItem[]>;
  done: number;
  goals: WeekGoalUI[];
  kind: WeekRowKind;
  total: number;
  userId: null | string;
}

// Spec 178 FR 3-14: the pure grouping of the week read (rows, cells, totals, "Not done", "+N").
export type WeekRowKind = "FORMER_MEMBER" | "MEMBER" | "UNASSIGNED" | "VIEWER";

export const CELL_LIMIT = 4;

const PERSON_KIND: Record<RoutineWeekPersonKind, WeekRowKind> = {
  FORMER_MEMBER: "FORMER_MEMBER",
  MEMBER: "MEMBER",
  VIEWER: "VIEWER",
};

export function cellVisible(
  items: RoutineWeekItem[],
  expanded: boolean,
): { moreCount: number; shown: RoutineWeekItem[] } {
  if (expanded || items.length <= CELL_LIMIT) {
    return { moreCount: 0, shown: items };
  }

  return {
    moreCount: items.length - CELL_LIMIT,
    shown: items.slice(0, CELL_LIMIT),
  };
}

export function dayDotTone(
  day: WeekDayTotal,
): "danger" | "neutral" | "none" | "success" {
  if (day.total === 0) {
    return "none";
  }

  if (day.hasOverdue) {
    return "danger";
  }

  return day.done === day.total ? "success" : "neutral";
}

export function groupRoutineWeek(input: GroupRoutineWeekInput): WeekGrid {
  const { clock, week } = input;
  const keep = keepOf(input);
  const items = week.items.filter(keep).sort(byOrder(week));
  const goals = week.weekGoals.filter(keep);
  const dated = items.filter(isDated);
  const days = week.days.map((date) => dayTotal(date, dated, clock));
  const rows = rowsOf(week).map((row) =>
    fillRow(row, {
      clock,
      goals: goals.filter((goal) => goal.rowUserId === row.userId),
      items: items.filter((item) => item.rowUserId === row.userId),
      week,
    }),
  );

  return {
    days,
    hasItems: items.length > 0 || goals.length > 0,
    rows,
  };
}

// Spec 178 FR 8: an unmarked past occurrence outside the mark window; a pending ONCE stays markable (174), so it is
// only "Overdue".
export function isNotDone(item: RoutineWeekItem, clock: RoutineClock): boolean {
  return (
    weekItemState(item, clock) === "OVERDUE" &&
    item.dueDate < addDays(clock.today, -ROUTINE_MARK_WINDOW_DAYS) &&
    item.task.frequencyKind !== "ONCE"
  );
}

export function weekItemState(
  item: RoutineWeekItem,
  clock: RoutineClock,
): RoutineOccurrenceState {
  return routineEffectiveState(item, clock);
}

function dayTotal(
  date: string,
  dated: RoutineWeekItem[],
  clock: RoutineClock,
): WeekDayTotal {
  const ofDay = dated.filter((item) => item.dueDate === date);
  const states = ofDay.map((item) => weekItemState(item, clock));

  return {
    date,
    done: states.filter((state) => state === "DONE").length,
    hasOverdue: states.includes("OVERDUE"),
    isToday: date === clock.today,
    total: ofDay.length,
  };
}

function fillRow(
  row: Pick<WeekRow, "kind" | "userId">,
  input: {
    clock: RoutineClock;
    goals: RoutineWeekGoal[];
    items: RoutineWeekItem[];
    week: RoutineWeek;
  },
): WeekRow {
  const { clock, goals, items, week } = input;
  const datedItems = items.filter(isDated);
  const doneDated = datedItems.filter(
    (item) => weekItemState(item, clock) === "DONE",
  ).length;

  return {
    cells: Object.fromEntries(
      week.days.map((date) => [
        date,
        items.filter((item) => item.dueDate === date),
      ]),
    ),
    done:
      doneDated +
      goals.reduce((sum, goal) => sum + Math.min(goal.done, goal.target), 0),
    goals: goals.map((goal) => ({
      done: goal.done,
      name: goal.task.name,
      routineId: goal.routineId,
      target: goal.target,
      taskId: goal.taskId,
    })),
    kind: row.kind,
    total:
      datedItems.length + goals.reduce((sum, goal) => sum + goal.target, 0),
    userId: row.userId,
  };
}

// "X times per week" marks sit in their day cell but are not dated occurrences (FR 11-12).
function isDated(item: RoutineWeekItem): boolean {
  return item.task.frequencyKind !== "TIMES_PER_WEEK";
}

function keepOf(input: GroupRoutineWeekInput) {
  const { filterRoutineIds, ownerId, week } = input;

  return (entry: { routineId: string }): boolean => {
    if (
      filterRoutineIds.length > 0 &&
      !filterRoutineIds.includes(entry.routineId)
    ) {
      return false;
    }

    return !ownerId || week.routines[entry.routineId]?.owner.id === ownerId;
  };
}

// FR 3: the people in the API order, "No fixed owner" last and only when the read says so.
function rowsOf(week: RoutineWeek): Pick<WeekRow, "kind" | "userId">[] {
  const people = week.people.map((person) => ({
    kind: PERSON_KIND[person.kind],
    userId: person.userId as null | string,
  }));

  return week.showUnassigned
    ? [...people, { kind: "UNASSIGNED" as const, userId: null }]
    : people;
}
