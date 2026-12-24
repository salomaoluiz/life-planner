import { addDays, mondayOf } from "./routineSchedule";

// Spec 178 FR 1: the week grid goes 26 weeks back and 26 ahead of the current week (the same window as the 176 split).
export const WEEK_LIMIT = 26;

export { mondayOf };

// Whether the week `delta` weeks away from `from` is still inside the window around the current one.
export function canShiftWeek(
  from: string,
  today: string,
  delta: number,
): boolean {
  const target = addDays(from, delta * 7);
  const current = mondayOf(today);
  const limit = WEEK_LIMIT * 7;

  return (
    target >= addDays(current, -limit) && target <= addDays(current, limit)
  );
}

export function shiftWeek(from: string, delta: number): string {
  return addDays(from, delta * 7);
}

// Whole weeks between the current week and `from` (negative = past).
export function weekOffset(from: string, today: string): number {
  const diff = Date.parse(from) - Date.parse(mondayOf(today));

  return Math.round(diff / (7 * 86_400_000));
}
