// Spec 188: the expense plan of a routine task (a finance recurrence the task drives).
export type ExpensePlanEndedReason =
  | "OWNER_MOVED"
  | "PLAN_REMOVED"
  | "ROUTINE_ARCHIVED"
  | "SOURCE_ARCHIVED"
  | "TASK_ARCHIVED";

// What the task form sends: `null` removes the plan, absent keeps it. Money in minor units; exactly one of the sources.
export interface ExpensePlanInput {
  accountId?: string;
  categoryId: string;
  creditCardId?: string;
  description?: string;
  notes?: null | string;
  tagIds?: string[];
  value: number;
}

export type ExpensePlanStatus = "ACTIVE" | "ENDED";

export interface RoutineExpensePlan {
  accountId: null | string;
  categoryId: string;
  creditCardId: null | string;
  currency: string;
  description: string;
  endedReason: ExpensePlanEndedReason | null;
  nextDate: null | string;
  notes: null | string;
  recurrenceId: string;
  status: ExpensePlanStatus;
  tagIds: string[];
  value: number;
}

// The chip on the rows of the reads (Today, Week, Overdue, Home).
export interface RoutineExpensePlanSummary {
  currency: string;
  status: ExpensePlanStatus;
  value: number;
}

// What a DONE mark created: the unpaid real row of the open occurrence.
export interface RoutineMarkExpense {
  currency: string;
  date: string;
  rowId: string;
  value: number;
}

export const EXPENSE_PLAN_ENDED_REASONS: ExpensePlanEndedReason[] = [
  "OWNER_MOVED",
  "PLAN_REMOVED",
  "ROUTINE_ARCHIVED",
  "SOURCE_ARCHIVED",
  "TASK_ARCHIVED",
];
