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

export function addDays(day: string, days: number): string {
  return fromMs(toMs(day) + days * DAY_MS);
}

// Spec 175: how many due days fall in `[from, toExclusive)`; closed form for DAY and WEEK, a loop over the steps for MONTH
// and YEAR (mirror of the API `countDueBetween`).
export function countDueBetween(
  task: ScheduledTask,
  from: string,
  toExclusive: string,
): number {
  const first = from < task.startDate ? task.startDate : from;
  const lastDay = addDays(toExclusive, -1);
  const last =
    task.endDate !== null && task.endDate < lastDay ? task.endDate : lastDay;

  if (first > last) {
    return 0;
  }

  const frequency = task.frequency;

  if (frequency.kind === "ONCE") {
    return task.startDate >= first && task.startDate <= last ? 1 : 0;
  }

  if (frequency.kind === "TIMES_PER_WEEK") {
    return 0;
  }

  if (frequency.unit === "DAY") {
    const fromIndex = Math.ceil(
      daysBetween(task.startDate, first) / frequency.interval,
    );
    const toIndex = Math.floor(
      daysBetween(task.startDate, last) / frequency.interval,
    );

    return Math.max(0, toIndex - fromIndex + 1);
  }

  if (frequency.unit === "WEEK") {
    return countWeekly(task.startDate, frequency, first, last);
  }

  return countMonthlyOrYearly(task, frequency, first, last);
}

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

// Spec 175: the first due day on or after `from`, or null (ended, never due, nothing within about ten years). TIMES_PER_WEEK
// has no fixed days, so null.
export function firstDueOnOrAfter(
  task: ScheduledTask,
  from: string,
): null | string {
  if (task.frequency.kind === "TIMES_PER_WEEK") {
    return null;
  }

  const first = from < task.startDate ? task.startDate : from;

  for (let offset = 0; offset <= NEXT_HORIZON_DAYS; offset += 1) {
    const day = addDays(first, offset);

    if (task.endDate !== null && day > task.endDate) {
      return null;
    }

    if (isDueOn(task, day)) {
      return day;
    }
  }

  return null;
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

export function mondayOf(day: string): string {
  return fromMs(toMs(day) - (isoWeekday(day) - 1) * DAY_MS);
}

// Spec 175: the first due day strictly after `date`.
export function nextDueAfter(task: ScheduledTask, date: string): null | string {
  return firstDueOnOrAfter(task, addDays(date, 1));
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

// Spec 175: whole periods from the period of `from` to the period of `to` (negative when `to` is earlier).
export function periodsBetween(
  from: string,
  to: string,
  unit: "MONTH" | "WEEK",
): number {
  if (unit === "WEEK") {
    return daysBetween(periodStart(from, "WEEK"), periodStart(to, "WEEK")) / 7;
  }

  return monthIndex(to) - monthIndex(from);
}

// Spec 175: the first day of the Monday-Sunday week or of the calendar month of a day.
export function periodStart(day: string, unit: "MONTH" | "WEEK"): string {
  return unit === "WEEK" ? mondayOf(day) : `${day.slice(0, 7)}-01`;
}

// "n times each Monday-Sunday week" for TIMES_PER_WEEK, else null.
export function weekTarget(task: ScheduledTask): null | number {
  return task.frequency.kind === "TIMES_PER_WEEK"
    ? task.frequency.timesPerWeek
    : null;
}

function countInWeek(
  weekdays: number[],
  weekMonday: string,
  first: string,
  last: string,
): number {
  return weekdays.filter((weekday) => {
    const day = addDays(weekMonday, weekday - 1);

    return day >= first && day <= last;
  }).length;
}

function countMonthlyOrYearly(
  task: ScheduledTask,
  frequency: { interval: number; unit: "DAY" | "MONTH" | "WEEK" | "YEAR" },
  first: string,
  last: string,
): number {
  const [startYear, startMonth, startDay] = parts(task.startDate);
  const stepMonths = frequency.interval * (frequency.unit === "YEAR" ? 12 : 1);
  const [firstYear, firstMonth] = parts(first);
  const gone = (firstYear - startYear) * 12 + (firstMonth - startMonth);
  let step = Math.max(0, Math.floor(gone / stepMonths) - 1);
  let count = 0;

  for (;;) {
    const total = startYear * 12 + (startMonth - 1) + step * stepMonths;
    const year = Math.floor(total / 12);
    const month = (total % 12) + 1;
    const clampedDay = Math.min(startDay, daysInMonth(year, month));
    const day = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;

    if (day > last) {
      return count;
    }

    if (day >= first) {
      count += 1;
    }

    step += 1;
  }
}

function countWeekly(
  startDate: string,
  frequency: { interval: number; weekdays: number[] },
  first: string,
  last: string,
): number {
  const startMonday = mondayOf(startDate);
  const firstWeek = daysBetween(startMonday, mondayOf(first)) / 7;
  const lastWeek = daysBetween(startMonday, mondayOf(last)) / 7;
  const step = frequency.interval;
  function countOf(week: number): number {
    return week % step === 0
      ? countInWeek(
          frequency.weekdays,
          addDays(startMonday, week * 7),
          first,
          last,
        )
      : 0;
  }

  if (firstWeek === lastWeek) {
    return countOf(firstWeek);
  }

  const middle = Math.max(
    0,
    Math.floor((lastWeek - 1) / step) - Math.floor(firstWeek / step),
  );

  return (
    countOf(firstWeek) + countOf(lastWeek) + middle * frequency.weekdays.length
  );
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

function monthIndex(day: string): number {
  const [year, month] = parts(day);

  return year * 12 + (month - 1);
}

function parts(day: string): [number, number, number] {
  const [year, month, date] = day.split("-").map(Number);

  return [year, month, date];
}

function toMs(day: string): number {
  return Date.parse(`${day}T00:00:00.000Z`);
}
