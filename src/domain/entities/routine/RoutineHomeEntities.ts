import { TaskTime } from "./RoutineEntities";
import { RoutineExpensePlanSummary } from "./RoutineExpensePlanEntities";
import { RoutineOccurrenceGoal } from "./RoutineGoalEntities";
import { RoutineHomePoints } from "./RoutinePointsEntities";
import { RoutineRoomRef } from "./RoutineRoomEntities";
import { RoutineStockHomeLink, RoutineStockMode } from "./RoutineStockEntities";

// Spec 181: the card on the Home. Rows shown before the "+N on Today" link, week goal lines before "+N week goals".
export const HOME_ROWS = 3;
export const HOME_WEEK_LINES = 2;
// How long a ticked row stays struck through (with the undo toast) before it leaves.
export const HOME_MARK_LINGER_MS = 4000;

export interface RoutineHome {
  hasRoutines: boolean;
  pending: RoutineHomePending[];
  pendingTotal: number;
  // Spec 189 FR 24: the goal lines and the requests to answer; absent when no family has points on.
  points?: RoutineHomePoints;
  rooms: RoutineRoomRef[];
  routines: Record<string, RoutineHomeRoutine>;
  summary: RoutineHomeSummary;
  timeZone?: string;
  today: string;
  weekGoals: RoutineHomeWeekGoal[];
  weekGoalsTotal: number;
}

export interface RoutineHomePending {
  anyMember: boolean;
  dueDate: string;
  // Spec 188: the planned value (the Home row does not draw it).
  expensePlan?: null | RoutineExpensePlanSummary;
  // Spec 191 FR 18: the goal of the day and what was logged (goal tasks only).
  goal?: RoutineOccurrenceGoal;
  name: string;
  ownerUserId: null | string;
  // Spec 189 FR 24: the "+N" value of the quick-mark row (family tasks with points on).
  points?: number;
  roomId: null | string;
  routineId: string;
  // The state the server computed; the client recomputes it every minute.
  state: "OVERDUE" | "PENDING";
  // Spec 186 FR 17: the linked items that are low or out (empty = nothing to warn about).
  stockItems: RoutineStockHomeLink[];
  stockMode: RoutineStockMode;
  taskId: string;
  time: TaskTime;
}

export interface RoutineHomeRoutine {
  color: string;
  icon: string;
  name: string;
}

export interface RoutineHomeSummary {
  done: number;
  due: number;
  incomingRequests: number;
  myOverdue: number;
  skipped: number;
  tomorrowDue: number;
}

export interface RoutineHomeWeekGoal {
  done: number;
  name: string;
  routineId: string;
  target: number;
  taskId: string;
}
