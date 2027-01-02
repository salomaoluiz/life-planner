// Spec 191: the daily quantity goal of a task of a personal routine, the entries logged on a day and the 30 day series.
// Amounts are JSON numbers with at most 2 decimals; the API owns every rule, the client only formats and pre-checks.
export const ROUTINE_GOAL_MAX_AMOUNT = 100000;
export const ROUTINE_GOAL_CHART_DAYS = 30;
export const ROUTINE_GOAL_UNIT_LABEL_MAX = 20;
export const ROUTINE_GOAL_CHIP_MULTIPLIERS = [1, 2, 3, 5] as const;

export const ROUTINE_GOAL_UNITS = [
  "GLASSES",
  "ML",
  "PAGES",
  "MINUTES",
  "HOURS",
  "KM",
  "STEPS",
  "TIMES",
  "CUSTOM",
] as const;

// `goal` of a goal day: the goal stored on the day, what was logged and whether the window still takes entries.
export interface RoutineGoalDay {
  canLog: boolean;
  dueDate: string;
  entryCount: number;
  goal: number;
  lastLoggedAt?: string;
  state: RoutineGoalDayStateValue;
  taskId: string;
  total: number;
  unit: RoutineGoalUnit;
  unitLabel?: string;
}

export type RoutineGoalDayStateValue =
  | "DONE"
  | "EMPTY"
  | "IN_PROGRESS"
  | "PARTIAL"
  | "SKIPPED";

export interface RoutineGoalDayView {
  // Newest first (today, yesterday, ...): the days the person can log on.
  allowedDates: string[];
  day: RoutineGoalDay;
  entries: RoutineGoalEntry[];
}

export interface RoutineGoalEntry {
  amount: number;
  id: string;
  loggedAt: string;
}

// What the client sends on a task write.
export interface RoutineGoalInput {
  amount: number;
  step?: number;
  unit: RoutineGoalUnit;
  // Only for `CUSTOM` (1-20 characters); every other unit ignores it.
  unitLabel?: string;
}

// `goal` of an occurrence (day, week, overdue, home) and of a history day.
export interface RoutineGoalSeries {
  average?: number;
  currentGoal: number;
  days: RoutineGoalSeriesDay[];
}

export interface RoutineGoalSeriesDay {
  date: string;
  goal?: number;
  skipped?: true;
  total?: number;
}

export type RoutineGoalUnit = (typeof ROUTINE_GOAL_UNITS)[number];

export interface RoutineOccurrenceGoal {
  goal: number;
  lastLoggedAt?: string;
  step: number;
  total: number;
  unit: RoutineGoalUnit;
  unitLabel?: string;
}

// `goal` of a task view (`step` is always there).
export interface RoutineTaskGoal {
  amount: number;
  step: number;
  unit: RoutineGoalUnit;
  unitLabel?: string;
}
