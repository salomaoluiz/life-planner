// Spec 173: every routine query key lives here, under one root, so a routine or task write invalidates exactly the
// screens it moves.
type Key = string[];

const ROOT = "routines";

export const routineKeys = {
  all: (): Key => [ROOT],
  // Spec 176: the weekly split of a family (`week` is a Monday).
  balance: (familyId: string, week: string): Key => [
    ROOT,
    "balance",
    familyId,
    week,
  ],
  balances: (): Key => [ROOT, "balance"],
  // Spec 190: the conversation of one occurrence (task + date); the prefix is every conversation of a task.
  comments: (taskId: string, dueDate: string): Key => [
    ROOT,
    "comments",
    taskId,
    dueDate,
  ],
  commentsOf: (taskId: string): Key => [ROOT, "comments", taskId],
  // Spec 174: the day read; `date` is undefined for "today" (the API default), `ownerId` for every owner.
  day: (date?: string, ownerId?: string): Key => [
    ROOT,
    "day",
    date ?? "today",
    ownerId ?? "all",
  ],
  days: (): Key => [ROOT, "day"],
  detail: (id: string): Key => [ROOT, "detail", id],
  // Spec 181: the Home card (`ownersKey` = the Home owner filter), under the routines root so every mark write refreshes it.
  // Spec 187: the linked expenses of one routine in one month (`month` is YYYY-MM); the prefixes refresh every month /
  // the whole feature (a finance row edit or delete moves the totals of any routine).
  expenseCandidates: (
    routineId: string,
    q: string,
    from: string,
    to: string,
  ): Key => [ROOT, "expense-candidates", routineId, q, from, to],
  expenseCandidatesOf: (routineId: string): Key => [
    ROOT,
    "expense-candidates",
    routineId,
  ],
  expenses: (routineId: string, month: string): Key => [
    ROOT,
    "expenses",
    routineId,
    month,
  ],
  expensesAll: (): Key => [ROOT, "expenses"],
  expensesOf: (routineId: string): Key => [ROOT, "expenses", routineId],
  // Spec 191: one goal day (task + date); the prefix is every goal day.
  goalDay: (taskId: string, dueDate: string): Key => [
    ROOT,
    "goal-day",
    taskId,
    dueDate,
  ],
  goalDays: (): Key => [ROOT, "goal-day"],
  home: (ownersKey: string): Key => [ROOT, "home", ownersKey],
  homes: (): Key => [ROOT, "home"],
  list: (ownerId: string, archived: boolean): Key => [
    ROOT,
    "list",
    ownerId,
    String(archived),
  ],
  // Spec 180: the notices modal of one routine and the settings preview of the day.
  notices: (routineId: string): Key => [ROOT, "notices", routineId],
  noticesToday: (): Key => [ROOT, "notices-today"],
  // Spec 179: the overdue read (`ownerId` undefined = every readable owner).
  overdue: (ownerId?: string): Key => [ROOT, "overdue", ownerId ?? "all"],
  overdues: (): Key => [ROOT, "overdue"],
  // Spec 183: the person report (`filter` is part of the key; `start` undefined = the current period).
  personReport: (
    userKey: string,
    period: string,
    start: string | undefined,
    ownerId: string | undefined,
    filter: string | undefined,
  ): Key => [
    ROOT,
    "report",
    "person",
    userKey,
    period,
    start ?? "current",
    ownerId ?? "ALL",
    filter ?? "ALL",
  ],
  // Spec 189: the points of one family (overview), its ledger by month, and every points read (a write invalidates all).
  points: (familyId: string): Key => [ROOT, "points", familyId],
  pointsAll: (): Key => [ROOT, "points"],
  pointsLedger: (familyId: string, month: string | undefined): Key => [
    ROOT,
    "points-ledger",
    familyId,
    month ?? "current",
  ],
  pointsLedgers: (): Key => [ROOT, "points-ledger"],
  // Spec 183: the weekly / monthly report (`start` undefined = the current period, `ownerId` undefined = ALL).
  report: (
    period: string,
    start: string | undefined,
    ownerId: string | undefined,
  ): Key => [ROOT, "report", period, start ?? "current", ownerId ?? "ALL"],
  // Spec 177: the swap options of one person of a family, and the turns of one task over a range.
  swapOptions: (familyId: string, userId: string): Key => [
    ROOT,
    "swap-options",
    familyId,
    userId,
  ],
  // Spec 177: the requests of one family (or every readable one).
  swapRequests: (familyId?: string): Key => [
    ROOT,
    "swap-requests",
    familyId ?? "all",
  ],
  // Spec 182: the history of one task (`month` undefined = the current one, `period` is the chip).
  taskHistories: (taskId: string): Key => [ROOT, "task-history", taskId],
  taskHistory: (
    taskId: string,
    month: string | undefined,
    period: string,
  ): Key => [ROOT, "task-history", taskId, month ?? "current", period],
  turns: (taskId: string, from: string, to: string): Key => [
    ROOT,
    "turns",
    taskId,
    from,
    to,
  ],
  // Spec 178: the week read (`week` is a Monday, undefined for the current week).
  week: (week?: string, ownerId?: string): Key => [
    ROOT,
    "week",
    week ?? "current",
    ownerId ?? "all",
  ],
  weeks: (): Key => [ROOT, "week"],
};
