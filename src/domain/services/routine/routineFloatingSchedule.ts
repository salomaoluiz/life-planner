import { TaskFrequency } from "@domain/entities/routine/RoutineEntities";

// Spec 185 FR 10-14: pure mirror of the API `FloatingSchedule` (same fixture table). A task that counts from the last
// time done opens its next date one interval after the anchor (the day it was done, a skip counts its due date, else the
// "last done before" typed by the owner). Days are `YYYY-MM-DD` strings and the math is UTC.
export interface FloatingTask {
  // The day the interval counts from; null = never done, so the start date is the open date.
  anchor: null | string;
  endDate: null | string;
  frequency: TaskFrequency;
  startDate: string;
}

const DAY_MS = 86_400_000;

// `day` plus `times` intervals; months and years clamp to the month end and `day` is the reference, so many steps never
// drift (31 Jan + 1 month = 28 Feb, + 2 months = 31 Mar). A frequency with no interval returns `day`.
export function addInterval(
  day: string,
  frequency: TaskFrequency,
  times = 1,
): string {
  if (frequency.kind !== "INTERVAL") {
    return day;
  }

  const steps = frequency.interval * times;

  switch (frequency.unit) {
    case "DAY":
      return addDays(day, steps);
    case "MONTH":
      return addMonths(day, steps);
    case "WEEK":
      return addDays(day, steps * 7);
    case "YEAR":
      return addMonths(day, steps * 12);
  }
}

// The open date once the task is done on `doneOn` (what the Mark done modal previews).
export function nextAfterDone(
  frequency: TaskFrequency,
  doneOn: string,
): string {
  return addInterval(doneOn, frequency);
}

// The open date: the anchor plus one interval (the start date without an anchor), never before the start date; null past
// the end date or for a frequency with no interval.
export function openDateFrom(input: FloatingTask): null | string {
  if (input.frequency.kind !== "INTERVAL") {
    return null;
  }

  const counted =
    input.anchor === null
      ? input.startDate
      : addInterval(input.anchor, input.frequency);
  const open = counted < input.startDate ? input.startDate : counted;

  return input.endDate !== null && open > input.endDate ? null : open;
}

// "NEXT DATES" of the task form: the open date and the following ones (empty when there is no open date).
export function previewDates(input: FloatingTask, count = 3): string[] {
  const open = openDateFrom(input);

  return open === null
    ? []
    : projectedDates(open, input.frequency, count, input.endDate);
}

// The open date and the next ones: `count` dates, never past the end date.
export function projectedDates(
  open: string,
  frequency: TaskFrequency,
  count: number,
  endDate: null | string = null,
): string[] {
  const dates: string[] = [];

  for (let step = 0; step < count; step += 1) {
    const day = addInterval(open, frequency, step);

    if (endDate !== null && day > endDate) {
      break;
    }

    dates.push(day);
  }

  return dates;
}

function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

function addMonths(day: string, months: number): string {
  const [year, month, date] = day.split("-").map(Number);
  const index = year * 12 + (month - 1) + months;
  const targetYear = Math.floor(index / 12);
  const targetMonth = (index % 12) + 1;
  const last = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();

  return `${String(targetYear).padStart(4, "0")}-${String(targetMonth).padStart(2, "0")}-${String(Math.min(date, last)).padStart(2, "0")}`;
}
