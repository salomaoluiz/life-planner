import { TaskFrequency } from "@domain/entities/routine/RoutineEntities";

// ISO weekdays: 1 = Monday ... 7 = Sunday.
export const ALL_WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];

// Spec 173 FR 28: "Days of the week" with all seven days every week is "Every day" (`INTERVAL DAY 1`).
export function collapseFrequency(frequency: TaskFrequency): TaskFrequency {
  if (
    frequency.kind === "INTERVAL" &&
    frequency.unit === "WEEK" &&
    frequency.interval === 1 &&
    frequency.weekdays.length === ALL_WEEKDAYS.length
  ) {
    return { interval: 1, kind: "INTERVAL", unit: "DAY" };
  }

  return frequency;
}

// Ascending, unique ISO weekdays.
export function normalizeWeekdays(weekdays: number[]): number[] {
  return [...new Set(weekdays)]
    .filter((day) => day >= 1 && day <= 7)
    .sort((a, b) => a - b);
}

export function toggleWeekday(weekdays: number[], day: number): number[] {
  return normalizeWeekdays(
    weekdays.includes(day)
      ? weekdays.filter((item) => item !== day)
      : [...weekdays, day],
  );
}
