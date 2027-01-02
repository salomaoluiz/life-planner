import { LEDGER_MONTHS_BACK } from "@domain/entities/routine/RoutinePointsEntities";

// The arrows stop at the current month and at the API limit.
export function canShiftMonth(
  month: string,
  current: string,
  delta: -1 | 1,
): boolean {
  const next = shiftMonth(month, delta);

  return delta === 1
    ? monthsBetween(next, current) >= 0
    : monthsBetween(next, current) <= LEDGER_MONTHS_BACK;
}

// Spec 189 FR 21: the ledger months are `YYYY-MM`, the current one down to 24 months back.
export function monthOf(day: string): string {
  return day.slice(0, 7);
}

export function monthsBetween(from: string, to: string): number {
  const [fromYear, fromMonth] = from.split("-").map(Number);
  const [toYear, toMonth] = to.split("-").map(Number);

  return (toYear - fromYear) * 12 + (toMonth - fromMonth);
}

// "December 2026" / "dezembro de 2026".
export function monthTitle(month: string, languageTag: string): string {
  const [year, value] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(Date.UTC(year, value - 1, 1)));
}

export function shiftMonth(month: string, delta: number): string {
  const [year, value] = month.split("-").map(Number);
  const index = year * 12 + (value - 1) + delta;

  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}
