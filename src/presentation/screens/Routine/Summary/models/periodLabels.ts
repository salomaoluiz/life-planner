import {
  REPORT_LOOKBACK_MONTHS,
  RoutineReportKind,
  RoutineReportPeriod,
} from "@domain/entities/routine/RoutineEntities";
import { addDays, mondayOf } from "@domain/services/routine/routineSchedule";
import { monthName } from "@screens/Routine/models/dates";
import { Translate } from "@screens/Routine/models/routineSummary";

// "mon 21" for a day of a week, "1–6" for the bucket of a month.
export function bucketLabel(
  bucket: { from: string; to: string },
  kind: RoutineReportKind,
  languageTag: string,
): string {
  if (kind === "WEEK") {
    return `${shortWeekday(bucket.from, languageTag)} ${dayOf(bucket.from)}`;
  }

  return bucket.from === bucket.to
    ? String(dayOf(bucket.from))
    : `${dayOf(bucket.from)}–${dayOf(bucket.to)}`;
}

export function canShift(
  range: { first: string; last: string },
  start: string,
  kind: RoutineReportKind,
  direction: -1 | 1,
): boolean {
  const target = shiftPeriod(kind, start, direction);

  return target >= range.first && target <= range.last;
}

export function longMonth(day: string, languageTag: string): string {
  const name = new Intl.DateTimeFormat(languageTag, {
    month: "long",
    timeZone: "UTC",
  }).format(utc(day));

  // English names are capitalised ("November"); Portuguese ones are not ("novembro").
  return languageTag.startsWith("en") ? capitalize(name) : name;
}

// The first and last period the API accepts (the period of today, and of 12 months before it).
export function periodRange(
  kind: RoutineReportKind,
  today: string,
): { first: string; last: string } {
  const back = addMonthsFirst(
    today.slice(0, 7) + "-01",
    -REPORT_LOOKBACK_MONTHS,
  );
  const backDay = `${back.slice(0, 8)}${today.slice(8, 10)}`;

  return kind === "WEEK"
    ? { first: mondayOf(backDay), last: mondayOf(today) }
    : { first: back, last: `${today.slice(0, 7)}-01` };
}

export function periodSubtitle(
  period: Pick<RoutineReportPeriod, "current" | "kind">,
  today: string,
  languageTag: string,
  t: Translate,
): string {
  const week = period.kind === "WEEK";

  if (!period.current) {
    return t(
      week
        ? "routines.summary.period.closedWeek"
        : "routines.summary.period.closedMonth",
    );
  }

  return t(
    week
      ? "routines.summary.period.currentWeek"
      : "routines.summary.period.currentMonth",
    {
      today: `${capitalize(shortWeekday(today, languageTag))} ${dayOf(today)}`,
    },
  );
}

export function periodTitle(
  period: Pick<RoutineReportPeriod, "end" | "kind" | "start">,
  languageTag: string,
  t: Translate,
): string {
  if (period.kind === "WEEK") {
    return t(
      "routines.summary.period.week",
      weekRange(period.start, period.end, languageTag),
    );
  }

  return capitalize(
    new Intl.DateTimeFormat(languageTag, {
      month: "long",
      timeZone: "UTC",
      year: "numeric",
    }).format(utc(period.start)),
  );
}

// "last week" or the name of the previous month.
export function previousLabel(
  kind: RoutineReportKind,
  previousStart: string,
  languageTag: string,
  t: Translate,
): string {
  return kind === "WEEK"
    ? t("routines.summary.previous.week")
    : t("routines.summary.previous.month", {
        month: longMonth(previousStart, languageTag),
      });
}

export function shiftPeriod(
  kind: RoutineReportKind,
  start: string,
  direction: -1 | 1,
): string {
  return kind === "WEEK"
    ? addDays(start, direction * 7)
    : addMonthsFirst(start, direction);
}

// Spec 183 FR 3: the switch keeps the reference day. A week becomes the month it starts in; a month becomes the week of
// its last counted day (today when it is the current month). The result is clamped to the range of the new kind.
export function switchKind(input: {
  countUntil: string;
  from: RoutineReportKind;
  start: string;
  to: RoutineReportKind;
  today: string;
}): string {
  const range = periodRange(input.to, input.today);
  const raw =
    input.to === "MONTH"
      ? `${input.start.slice(0, 7)}-01`
      : mondayOf(input.countUntil);

  if (raw < range.first) {
    return range.first;
  }

  return raw > range.last ? range.last : raw;
}

// "Dec 21–27" / "21 a 27 dez": the day first outside English; the month of the first day is dropped when both days share it.
export function weekRange(
  start: string,
  end: string,
  languageTag: string,
): { from: string; to: string } {
  const dayFirst = !languageTag.startsWith("en");
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  function label(day: string, withMonth: boolean) {
    if (!withMonth) {
      return String(dayOf(day));
    }

    const month = monthName(day, languageTag);

    return dayFirst ? `${dayOf(day)} ${month}` : `${month} ${dayOf(day)}`;
  }

  if (sameMonth) {
    return dayFirst
      ? { from: label(start, false), to: label(end, true) }
      : { from: label(start, true), to: label(end, false) };
  }

  return { from: label(start, true), to: label(end, true) };
}

// "2026-11-01" + 1 month = "2026-12-01" (always the first of a month).
function addMonthsFirst(day: string, delta: number): string {
  const { month, year } = parts(day);
  const index = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (index % 12) + 1;

  return `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function dayOf(day: string): number {
  return Number(day.slice(8, 10));
}

function parts(day: string): { month: number; year: number } {
  return { month: Number(day.slice(5, 7)), year: Number(day.slice(0, 4)) };
}

function shortWeekday(day: string, languageTag: string): string {
  return new Intl.DateTimeFormat(languageTag, {
    timeZone: "UTC",
    weekday: "short",
  })
    .format(utc(day))
    .replace(/\./g, "")
    .toLowerCase();
}

function utc(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, date));
}
