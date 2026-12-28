import { TaskFrequency } from "@domain/entities/routine/RoutineEntities";

// Spec 173 FR 6-10: pure mirror of the API `RoutineSchedule` (same fixtures). Days are `YYYY-MM-DD` strings and the
// math is UTC, so a time zone or a DST change never moves a date.
export interface ScheduledTask {
  endDate: null | string;
  frequency: TaskFrequency;
  startDate: string;
}

const DAY_MS = 86_400_000;
// The farthest due date looked for by `nextDueDates` (a `YEAR` x 10 task needs a little over ten years).
const NEXT_HORIZON_DAYS = 3_700;

// The due days inside `from..to` (inclusive), ascending.
export function dueDatesBetween(
  task: ScheduledTask,
  from: string,
  to: string,
): string[] {
  const first = from < task.startDate ? task.startDate : from;
  const last = task.endDate !== null && task.endDate < to ? task.endDate : to;
  const dates: string[] = [];

  for (let ms = toMs(first); ms <= toMs(last); ms += DAY_MS) {
    const day = fromMs(ms);

    if (isDueOn(task, day)) {
      dates.push(day);
    }
  }

  return dates;
}

// Is the task due on `date`? TIMES_PER_WEEK has no fixed days, so never.
export function isDueOn(task: ScheduledTask, date: string): boolean {
  if (date < task.startDate || (task.endDate !== null && date > task.endDate)) {
    return false;
  }

  const frequency = task.frequency;

  if (frequency.kind === "ONCE") {
    return date === task.startDate;
  }

  if (frequency.kind === "TIMES_PER_WEEK") {
    return false;
  }

  const [startYear, startMonth, startDay] = parts(task.startDate);
  const [year, month, day] = parts(date);
  const clamped = day === Math.min(startDay, daysInMonth(year, month));

  switch (frequency.unit) {
    case "DAY":
      return daysBetween(task.startDate, date) % frequency.interval === 0;
    case "MONTH":
      return (
        ((year - startYear) * 12 + (month - startMonth)) %
          frequency.interval ===
          0 && clamped
      );
    case "WEEK":
      return (
        (daysBetween(mondayOf(task.startDate), mondayOf(date)) / 7) %
          frequency.interval ===
          0 && frequency.weekdays.includes(isoWeekday(date))
      );
    case "YEAR":
      return (
        month === startMonth &&
        (year - startYear) % frequency.interval === 0 &&
        clamped
      );
  }
}

// ISO weekday of a day: 1 = Monday ... 7 = Sunday.
export function isoWeekday(day: string): number {
  const value = new Date(toMs(day)).getUTCDay();

  return value === 0 ? 7 : value;
}

// The next `count` due days from `today` (inclusive), for the form's "Next: today, Wed 23, Fri 25" line.
export function nextDueDates(
  task: ScheduledTask,
  today: string,
  count: number,
): string[] {
  const horizon = fromMs(toMs(today) + NEXT_HORIZON_DAYS * DAY_MS);

  return dueDatesBetween(task, today, horizon).slice(0, count);
}

// "n times each Monday-Sunday week" for TIMES_PER_WEEK, else null.
export function weekTarget(task: ScheduledTask): null | number {
  return task.frequency.kind === "TIMES_PER_WEEK"
    ? task.frequency.timesPerWeek
    : null;
}

function daysBetween(from: string, to: string): number {
  return Math.round((toMs(to) - toMs(from)) / DAY_MS);
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function fromMs(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function mondayOf(day: string): string {
  return fromMs(toMs(day) - (isoWeekday(day) - 1) * DAY_MS);
}

function parts(day: string): [number, number, number] {
  const [year, month, date] = day.split("-").map(Number);

  return [year, month, date];
}

function toMs(day: string): number {
  return Date.parse(`${day}T00:00:00.000Z`);
}
