import {
  RoutineRotation,
  RoutineRotationUnit,
} from "@domain/entities/routine/RoutineEntities";

import {
  countDueBetween,
  firstDueOnOrAfter,
  isDueOn,
  nextDueAfter,
  periodsBetween,
  periodStart,
  ScheduledTask,
} from "./routineSchedule";

// Spec 175 FR 6: pure mirror of the API `RotationTurn` (same fixtures). The turn of a date is a function of the calendar:
// marks never move it.
export interface RotationTurnOn {
  date: string;
  userId: string;
}

type PeriodUnit = "MONTH" | "WEEK";

// FR 9: the first due date on or after max(start, today); `startDate` when nothing is due any more; max(start, today) for
// TIMES_PER_WEEK (it has no fixed days).
export function routineRotationAnchor(
  task: ScheduledTask,
  today: string,
): string {
  const from = task.startDate > today ? task.startDate : today;

  if (task.frequency.kind === "TIMES_PER_WEEK") {
    return from;
  }

  return firstDueOnOrAfter(task, from) ?? task.startDate;
}

// FR 6: the next `count` turns from `from` (included): due dates with their person.
export function routineRotationNextTurns(
  task: ScheduledTask,
  rotation: RoutineRotation,
  from: string,
  count: number,
): RotationTurnOn[] {
  const turns: RotationTurnOn[] = [];

  if (task.frequency.kind === "TIMES_PER_WEEK") {
    return turns;
  }

  let date = firstDueOnOrAfter(task, from);

  while (date !== null && turns.length < count) {
    const userId = routineRotationTurn(task, rotation, date);

    if (userId !== null) {
      turns.push({ date, userId });
    }

    date = nextDueAfter(task, date);
  }

  return turns;
}

// FR 10 pre-fill: who has the turn on `date` (or on the first due date after it) under the current settings.
export function routineRotationStartFor(
  task: ScheduledTask & { rotation: RoutineRotation },
  date: string,
): null | string {
  const direct = routineRotationTurn(task, task.rotation, date);

  if (direct !== null) {
    return direct;
  }

  const next = firstDueOnOrAfter(task, date);

  return next === null ? null : routineRotationTurn(task, task.rotation, next);
}

// The user whose turn it is on `date`; null when nobody has the turn that day.
export function routineRotationTurn(
  task: ScheduledTask,
  rotation: RoutineRotation,
  date: string,
): null | string {
  const size = rotation.memberIds.length;

  if (size === 0 || !hasTurn(task, date)) {
    return null;
  }

  return rotation.memberIds[
    wrap(rotation.anchorPosition + turnsFromAnchor(task, rotation, date), size)
  ];
}

// How many periods in `[fromStart, toStart)` (period starts) hold at least one due day.
function activePeriods(
  task: ScheduledTask,
  unit: PeriodUnit,
  fromStart: string,
  toStart: string,
): number {
  if (toStart <= fromStart) {
    return 0;
  }

  if (dueInEveryPeriod(task, unit)) {
    return periodsBetween(fromStart, toStart, unit);
  }

  let count = 0;

  for (
    let start = fromStart;
    start < toStart;
    start = nextPeriodStart(start, unit)
  ) {
    if (countDueBetween(task, start, nextPeriodStart(start, unit)) > 0) {
      count += 1;
    }
  }

  return count;
}

// True when the task has a due day in every period of that unit, so counting periods needs no scan.
function dueInEveryPeriod(task: ScheduledTask, unit: PeriodUnit): boolean {
  const frequency = task.frequency;

  if (frequency.kind === "TIMES_PER_WEEK") {
    return true;
  }

  if (frequency.kind !== "INTERVAL") {
    return false;
  }

  const length = unit === "WEEK" ? 7 : 28;

  switch (frequency.unit) {
    case "DAY":
      return frequency.interval <= length;
    case "MONTH":
      return unit === "MONTH" && frequency.interval === 1;
    case "WEEK":
      return frequency.interval * 7 <= length;
    default:
      return false;
  }
}

function hasTurn(task: ScheduledTask, date: string): boolean {
  if (task.frequency.kind === "TIMES_PER_WEEK") {
    return (
      date >= task.startDate && (task.endDate === null || date <= task.endDate)
    );
  }

  return isDueOn(task, date);
}

function nextPeriodStart(start: string, unit: PeriodUnit): string {
  const base = Date.parse(`${start}T00:00:00.000Z`);
  const next = new Date(base + (unit === "WEEK" ? 7 : 31) * 86_400_000)
    .toISOString()
    .slice(0, 10);

  return unit === "WEEK" ? next : periodStart(next, "MONTH");
}

function periodUnitOf(
  task: ScheduledTask,
  unit: RoutineRotationUnit,
): null | PeriodUnit {
  if (task.frequency.kind === "TIMES_PER_WEEK") {
    return "WEEK";
  }

  return unit === "OCCURRENCE" ? null : unit;
}

// FR 6: how many turns passed between the anchor and the date (negative before the anchor).
function turnsFromAnchor(
  task: ScheduledTask,
  rotation: RoutineRotation,
  date: string,
): number {
  const unit = periodUnitOf(task, rotation.unit);
  const anchor = rotation.anchorDate;

  if (unit === null) {
    return date >= anchor
      ? countDueBetween(task, anchor, date)
      : -countDueBetween(task, date, anchor);
  }

  const anchorStart = periodStart(anchor, unit);
  const dateStart = periodStart(date, unit);

  return dateStart >= anchorStart
    ? activePeriods(task, unit, anchorStart, dateStart)
    : -activePeriods(task, unit, dateStart, anchorStart);
}

// Positive modulo.
function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}
