// Spec 187: finance rows linked to a routine (the Expenses tab and the link modal). Money is integer cents.
export const RoutineExpenseGroupType = {
  INSTALLMENT_PLAN: "INSTALLMENT_PLAN",
  RECURRENCE: "RECURRENCE",
  SINGLE: "SINGLE",
  SPLIT: "SPLIT",
} as const;

export type RoutineExpenseGroupType =
  (typeof RoutineExpenseGroupType)[keyof typeof RoutineExpenseGroupType];

export const RoutineExpenseScope = {
  ALL: "ALL",
  ONLY_THIS: "ONLY_THIS",
  THIS_AND_NEXT: "THIS_AND_NEXT",
} as const;

export type RoutineExpenseScope =
  (typeof RoutineExpenseScope)[keyof typeof RoutineExpenseScope];

// Why a group cannot be linked (`ROUTINE_LINK_NOT_ALLOWED`).
export const RoutineLinkRefusal = {
  EXTERNALLY_LOCKED: "EXTERNALLY_LOCKED",
  OWNER_NOT_ALLOWED: "OWNER_NOT_ALLOWED",
  STOCK_PURCHASE: "STOCK_PURCHASE",
  SYSTEM_ROW: "SYSTEM_ROW",
  TRANSFER: "TRANSFER",
} as const;

export interface ChangeRoutineExpenseTaskInput {
  routineId: string;
  rowId: string;
  scope?: RoutineExpenseScope;
  taskId: null | string;
}

export interface GetRoutineExpenseCandidatesParams {
  cursor?: string;
  from?: string;
  q?: string;
  routineId: string;
  to?: string;
}

export interface GetRoutineExpensesParams {
  cursor?: string;
  month?: string;
  routineId: string;
}

export interface LinkRoutineExpensesInput {
  items: { groupId: string; groupType: RoutineExpenseGroupType }[];
  routineId: string;
  taskId?: string;
}

export interface LinkRoutineExpensesResult {
  linked: number;
  moved: number;
}

export interface RoutineExpenseCandidate {
  categoryId?: string;
  currency: string;
  // Only for a routine the requester can read.
  currentRoutine?: { id: string; name: string };
  date: string;
  description: string;
  frequency?: { interval: number; unit: string };
  groupId: string;
  groupType: RoutineExpenseGroupType;
  installmentCount?: number;
  kind: RoutineExpenseKind;
  // Only for the viewer's own personal row in a family routine.
  payer?: { id: string; name: string };
  projected: boolean;
  sourceName?: string;
  value: number;
}

export interface RoutineExpenseCandidatesPage {
  categories: Record<string, RoutineExpenseCategory>;
  items: RoutineExpenseCandidate[];
  nextCursor: null | string;
  suggestions: RoutineExpenseCandidate[];
}

export interface RoutineExpenseCategory {
  color: string;
  icon: string;
  name: string;
  // The names from the root to the category (a category the requester cannot read is absent from the lookups).
  path: string[];
}

export interface RoutineExpenseItem {
  approx: boolean;
  canOpen: boolean;
  canRemove: boolean;
  categoryId?: string;
  currency: string;
  date: string;
  description: string;
  groupId: string;
  groupType: RoutineExpenseGroupType;
  id: string;
  installment?: { count: number; number: number };
  kind: RoutineExpenseKind;
  occurrence?: { number: number };
  paid?: boolean;
  payer?: { id: string; name: string };
  personal: boolean;
  planned: boolean;
  sourceName?: string;
  taskId?: string;
  value: number;
  // The value in BRL at the rate on or before the date; absent for a foreign row without a rate.
  valueBrl?: number;
}

export type RoutineExpenseKind = "EXPENSE" | "INCOME";

export interface RoutineExpenseLast12 {
  approx: boolean;
  average: number;
  byMonth: { month: string; total: number }[];
  byTask: { taskId: null | string; total: number }[];
  missingRate: number;
  total: number;
}

export interface RoutineExpenseMonthSummary {
  approx: boolean;
  count: number;
  missingRate: number;
  month: string;
  // Rows that already happened (never the planned ones).
  planned?: number;
  plannedCount?: number;
  total: number;
}

export interface RoutineExpensePage {
  categories: Record<string, RoutineExpenseCategory>;
  items: RoutineExpenseItem[];
  nextCursor: null | string;
  // Only on the first page (no cursor).
  summary?: RoutineExpenseSummary;
  tasks: Record<string, string>;
}

// The stock consumed by the routine, outside the finance total.
export interface RoutineExpenseStockSummary {
  approx: boolean;
  last12: number;
  missingRate: number;
  month: number;
  noValueCount: number;
}

export interface RoutineExpenseSummary {
  last12: RoutineExpenseLast12;
  month: RoutineExpenseMonthSummary;
  stock: RoutineExpenseStockSummary;
}

export type RoutineLinkRefusal =
  (typeof RoutineLinkRefusal)[keyof typeof RoutineLinkRefusal];

export interface RoutineLinkRefusedItem {
  groupId: string;
  reason: RoutineLinkRefusal;
}

export interface UnlinkRoutineExpenseInput {
  routineId: string;
  rowId: string;
  scope?: RoutineExpenseScope;
}
