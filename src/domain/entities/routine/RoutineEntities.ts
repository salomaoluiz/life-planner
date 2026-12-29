import { RecurrenceUnit } from "@domain/entities/financial/RecurrenceEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 173: a routine groups tasks; a task has a frequency, a time of day and assignees.
export interface ArchivedRoutineTask {
  archivedAt: string;
  id: string;
  name: string;
}

export interface CreateRoutineTaskInput {
  assigneeIds?: string[];
  endDate?: null | string;
  frequency: TaskFrequency;
  name: string;
  notes?: null | string;
  startDate: string;
  time: TaskTime;
}

export type RoutineDayPeriod = "AFTERNOON" | "EVENING" | "MORNING";

export interface RoutineDetail {
  archivedTasks: ArchivedRoutineTask[];
  item: RoutineSummary;
  tasks: RoutineTask[];
}

export type RoutineFrequencyKind = "INTERVAL" | "ONCE" | "TIMES_PER_WEEK";

export interface RoutineOwner {
  id: string;
  // The family name; "" for a personal routine (the app shows "Personal").
  name: string;
  type: OwnerType;
}

export interface RoutinesCounts {
  active: number;
  archived: number;
}

export interface RoutinesPage {
  counts: RoutinesCounts;
  items: RoutineSummary[];
  nextCursor: null | string;
}

export interface RoutineSummary {
  archivedAt: null | string;
  assigneeIds: string[];
  color: string;
  description: null | string;
  icon: string;
  id: string;
  name: string;
  owner: RoutineOwner;
  readOnly: boolean;
  taskCount: number;
  taskPreview: string[];
}

export interface RoutineTask {
  archivedAt: null | string;
  assigneeIds: string[];
  endDate: null | string;
  frequency: TaskFrequency;
  id: string;
  name: string;
  notes: null | string;
  routineId: string;
  startDate: string;
  time: TaskTime;
}

export type RoutineTimeKind = "ANY" | "EXACT" | "PERIOD";

export type TaskFrequency =
  | { interval: number; kind: "INTERVAL"; unit: "DAY" | "MONTH" | "YEAR" }
  | {
      interval: number;
      kind: "INTERVAL";
      unit: "WEEK";
      weekdays: number[];
    }
  | { kind: "ONCE" }
  | { kind: "TIMES_PER_WEEK"; timesPerWeek: number };

export type TaskTime =
  | { kind: "ANY" }
  | { kind: "EXACT"; time: string }
  | { kind: "PERIOD"; period: RoutineDayPeriod };

export type UpdateRoutineTaskInput = Partial<CreateRoutineTaskInput> & {
  archived?: boolean;
};

export const ROUTINE_DAY_PERIODS: RoutineDayPeriod[] = [
  "MORNING",
  "AFTERNOON",
  "EVENING",
];

// Spec 173 FR 6: the 114 limits per unit (lower bound 1) and 1-6 times a week.
export const ROUTINE_INTERVAL_LIMITS: Record<RecurrenceUnit, number> = {
  DAY: 365,
  MONTH: 24,
  WEEK: 52,
  YEAR: 10,
};
export const ROUTINE_MAX_TIMES_PER_WEEK = 6;
export const ROUTINE_NAME_MAX = 60;
export const ROUTINE_DESCRIPTION_MAX = 500;
export const ROUTINE_TASK_NAME_MAX = 80;
export const ROUTINE_TASK_NOTES_MAX = 1000;
// Spec 173 FR 9: the start date range.
export const ROUTINE_MIN_DATE = "2000-01-01";
export const ROUTINE_MAX_DATE = "2100-12-31";
