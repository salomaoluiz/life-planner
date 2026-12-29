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

// Spec 174 FR 27: the day read. `time` is the task time of the occurrence, `week` is set for TIMES_PER_WEEK only.
export interface RoutineDay {
  date: string;
  items: RoutineOccurrence[];
  previous: RoutineOccurrence[];
  routines: Record<string, RoutineRef>;
  summary: { done: number; due: number; skipped: number };
  // The user's zone (additive to the spec contract); absent from an older API, then the device zone is used.
  timeZone?: string;
  today: string;
  upcoming: RoutineOccurrence[];
  weekGoals: RoutineOccurrence[];
}

export type RoutineDayPeriod = "AFTERNOON" | "EVENING" | "MORNING";

export interface RoutineDetail {
  archivedTasks: ArchivedRoutineTask[];
  item: RoutineSummary;
  // Spec 174 FR 29: the marks of the routine, for the delete confirmation.
  markCount: number;
  tasks: RoutineTask[];
}

export type RoutineFrequencyKind = "INTERVAL" | "ONCE" | "TIMES_PER_WEEK";

export type RoutineMarkStatus = "DONE" | "SKIPPED";

export interface RoutineOccurrence {
  dueDate: string;
  mark: null | RoutineTaskMark;
  routineId: string;
  state: RoutineOccurrenceState;
  task: {
    assigneeIds: string[];
    frequencyKind: RoutineFrequencyKind;
    name: string;
    time: TaskTime;
  };
  taskId: string;
  week: null | { done: number; target: number };
}

export type RoutineOccurrenceState = "DONE" | "OVERDUE" | "PENDING" | "SKIPPED";

export interface RoutineOwner {
  id: string;
  // The family name; "" for a personal routine (the app shows "Personal").
  name: string;
  type: OwnerType;
}

export interface RoutineRef {
  color: string;
  icon: string;
  name: string;
  owner: RoutineOwner;
  readOnly: boolean;
}

export interface RoutinesCounts {
  active: number;
  archived: number;
}

export type RoutineSkipReason = "NO_TIME" | "NOT_NEEDED" | "TRAVELING";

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
  // Spec 174 FR 29: the marks of the task, for the delete confirmation.
  markCount: number;
  name: string;
  notes: null | string;
  routineId: string;
  startDate: string;
  time: TaskTime;
}

export interface RoutineTaskMark {
  doneById: null | string;
  doneOn: string;
  id: string;
  markedAt: string;
  markedById: null | string;
  skipReason: null | string;
  skipReasonKey: null | RoutineSkipReason;
  status: RoutineMarkStatus;
}

export type RoutineTimeKind = "ANY" | "EXACT" | "PERIOD";

// Spec 174 FR 15-16: a done mark (as the user or for a member) or a skip with an optional reason.
export type SetMarkInput =
  | { doneById?: string; status: "DONE" }
  | {
      skipReason?: string;
      skipReasonKey?: RoutineSkipReason;
      status: "SKIPPED";
    };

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

// Spec 174 FR 15 and 11: the skip text limit and the mark window around today (mirror of the API constants).
export const ROUTINE_SKIP_REASON_MAX = 200;
export const ROUTINE_MARK_WINDOW_DAYS = 7;
export const ROUTINE_SKIP_REASONS: RoutineSkipReason[] = [
  "NO_TIME",
  "NOT_NEEDED",
  "TRAVELING",
];
