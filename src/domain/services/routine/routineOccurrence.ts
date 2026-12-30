import {
  RoutineFrequencyKind,
  RoutineOccurrence,
  RoutineOccurrenceState,
  RoutineTaskMark,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";

import { routineIsMissed } from "./routineMissedRule";

// Spec 174 FR 18-19: pure mirror of the API `OccurrenceState` (same fixtures). Times are wall-clock.
export interface RoutineClock {
  // Minutes since local midnight (0..1439).
  minutes: number;
  // The local calendar date, `YYYY-MM-DD`.
  today: string;
}

export type RoutineOccurrencePeriod =
  | "AFTERNOON"
  | "ANY"
  | "EVENING"
  | "MORNING";

const NOON = 720;
const SIX_PM = 1080;
const END_OF_DAY = 1440;
// Morning ends 12:00, afternoon 18:00; the evening never ends on its own day (FR 18).
const PERIOD_END: Record<"AFTERNOON" | "EVENING" | "MORNING", number> = {
  AFTERNOON: SIX_PM,
  EVENING: END_OF_DAY,
  MORNING: NOON,
};

// The clock of a time zone at `now`; an unknown or missing zone falls back to the device zone.
export function routineClockIn(
  timeZone: string | undefined,
  now: Date,
): RoutineClock {
  const parts = new Map(
    formatterFor(timeZone)
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  const hour = Number(parts.get("hour")) % 24;

  return {
    minutes: hour * 60 + Number(parts.get("minute")),
    today: `${parts.get("year")}-${parts.get("month")}-${parts.get("day")}`,
  };
}

// The state shown for an occurrence: a TIMES_PER_WEEK task has no fixed day, so unmarked it is only late on today.
export function routineEffectiveState(
  occurrence: RoutineOccurrence,
  clock: RoutineClock,
): RoutineOccurrenceState {
  if (
    occurrence.week !== null &&
    occurrence.mark === null &&
    occurrence.dueDate !== clock.today
  ) {
    return "PENDING";
  }

  return routineOccurrenceState({
    clock,
    dueDate: occurrence.dueDate,
    frequencyKind: occurrence.task.frequencyKind,
    mark: occurrence.mark,
    missedOn: occurrence.missedOn,
    time: occurrence.task.time,
  });
}

// FR 19: PERIOD keeps its period; EXACT is morning before 12:00, afternoon until 17:59, evening after; ANY has none.
export function routineOccurrencePeriod(
  time: TaskTime,
): RoutineOccurrencePeriod {
  if (time.kind === "PERIOD") {
    return time.period;
  }

  if (time.kind === "ANY") {
    return "ANY";
  }

  const minutes = timeMinutes(time.time);

  if (minutes < NOON) {
    return "MORNING";
  }

  return minutes < SIX_PM ? "AFTERNOON" : "EVENING";
}

// FR 18: marked wins; a past day is overdue (missed once its missed day arrived, spec 179); today is late when the time (or the period end) has passed.
export function routineOccurrenceState(input: {
  clock: RoutineClock;
  dueDate: string;
  frequencyKind?: RoutineFrequencyKind;
  mark: null | Pick<RoutineTaskMark, "status">;
  missedOn?: null | string;
  time: TaskTime;
}): RoutineOccurrenceState {
  const { clock, dueDate, mark, time } = input;

  if (mark) {
    return mark.status === "DONE" ? "DONE" : "SKIPPED";
  }

  if (dueDate < clock.today) {
    return routineIsMissed({
      clock,
      frequencyKind: input.frequencyKind ?? "INTERVAL",
      mark,
      missedOn: input.missedOn ?? null,
    })
      ? "MISSED"
      : "OVERDUE";
  }

  if (dueDate > clock.today) {
    return "PENDING";
  }

  if (time.kind === "EXACT") {
    return clock.minutes > timeMinutes(time.time) ? "OVERDUE" : "PENDING";
  }

  if (time.kind === "PERIOD") {
    return clock.minutes >= PERIOD_END[time.period] ? "OVERDUE" : "PENDING";
  }

  return "PENDING";
}

function formatterFor(timeZone: string | undefined): Intl.DateTimeFormat {
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    year: "numeric",
  };

  try {
    return new Intl.DateTimeFormat("en-CA", { ...options, timeZone });
  } catch {
    return new Intl.DateTimeFormat("en-CA", options);
  }
}

function timeMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}
