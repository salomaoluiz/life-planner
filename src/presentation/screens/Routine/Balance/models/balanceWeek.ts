import { addDays, mondayOf } from "@domain/services/routine/routineSchedule";
import { Translate } from "@screens/Routine/models/routineSummary";

// Spec 176 FR 6, 13: the week of the Split screen is Monday to Sunday, 26 weeks back and 26 ahead of the current one.
export const BALANCE_WEEK_LIMIT = 26;

export interface WeekRange {
  from: string;
  to: string;
}

// Whether the week `delta` weeks away from `from` is still inside the window around the current one.
export function canShift(from: string, today: string, delta: number): boolean {
  const target = addDays(from, delta * 7);
  const current = mondayOf(today);
  const limit = BALANCE_WEEK_LIMIT * 7;

  return (
    target >= addDays(current, -limit) && target <= addDays(current, limit)
  );
}

export function shiftWeek(from: string, delta: number): string {
  return addDays(from, delta * 7);
}

// "21 a 27 dez" / "Dec 21 to 27" in one month, "28 dez a 3 jan" / "Dec 28 to Jan 3" across two.
export function weekLabel(
  range: WeekRange,
  languageTag: string,
  t: Translate,
): string {
  const fromMonth = monthName(range.from, languageTag);
  const toMonth = monthName(range.to, languageTag);
  const fromDay = String(Number(range.from.slice(8)));
  const toDay = String(Number(range.to.slice(8)));

  if (range.from.slice(0, 7) === range.to.slice(0, 7)) {
    return t("routines.balance.weekLabelSameMonth", {
      from: fromDay,
      month: fromMonth,
      to: toDay,
    });
  }

  const english = languageTag.toLowerCase().startsWith("en");

  return t("routines.balance.weekLabel", {
    from: english ? `${fromMonth} ${fromDay}` : `${fromDay} ${fromMonth}`,
    to: english ? `${toMonth} ${toDay}` : `${toDay} ${toMonth}`,
  });
}

export function weekOf(date: string): WeekRange {
  const from = mondayOf(date);

  return { from, to: addDays(from, 6) };
}

function monthName(day: string, languageTag: string): string {
  const [year, month, date] = day.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(Date.UTC(year, month - 1, date)))
    .replace(/\./g, "");
}
