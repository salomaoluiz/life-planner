import { RecurrenceUnit } from "@domain/entities/financial/RecurrenceEntity";
import { NotificationType } from "@domain/entities/notification/NotificationEntity";
import { OccurrenceComments } from "@domain/entities/routine/RoutineCommentEntities";
import {
  ExpensePlanInput,
  RoutineExpensePlan,
  RoutineExpensePlanSummary,
} from "@domain/entities/routine/RoutineExpensePlanEntities";
import {
  RoutineGoalInput,
  RoutineGoalSeries,
  RoutineOccurrenceGoal,
  RoutineTaskGoal,
} from "@domain/entities/routine/RoutineGoalEntities";
import { RoutineRoomRef } from "@domain/entities/routine/RoutineRoomEntities";
import {
  RoutineConsumptionInput,
  RoutineStockLink,
  RoutineStockLinkInput,
  RoutineStockLinkLite,
  RoutineStockMode,
} from "@domain/entities/routine/RoutineStockEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 173: a routine groups tasks; a task has a frequency, a time of day and assignees.
export interface ArchivedRoutineTask {
  archivedAt: string;
  // Spec 182: frozen at the archive date (null for a ONCE task or an older API).
  history: null | RoutineArchivedHistory;
  id: string;
  name: string;
}

export interface CreateRoutineTaskInput {
  assigneeIds?: string[];
  endDate?: null | string;
  // Spec 188 FR 1: the expense plan the task drives (`null` removes it; absent keeps it).
  expensePlan?: ExpensePlanInput | null;
  frequency: TaskFrequency;
  // Spec 191 FR 1: the daily quantity goal (personal routines, `INTERVAL` + `CALENDAR`); `null` removes it on update, absent = unchanged.
  goal?: null | RoutineGoalInput;
  // Spec 185 FR 14: the day it was last done before using the app (counting from the last time done only); `null` clears.
  lastDoneBefore?: null | string;
  // Spec 185 FR 18: `true`/`false` is the owner's choice, `null` goes back to automatic; absent = unchanged.
  maintenance?: boolean | null;
  name: string;
  notes?: null | string;
  // Spec 185 FR 1: the room of the task (`null` clears it on update).
  roomId?: null | string;
  // Spec 175: assign the task to a rotation (family routines, not ONCE). Without `assigneeIds`.
  rotation?: RoutineRotationInput;
  // Spec 185 FR 10: `CALENDAR` (default) or counting from the last time done.
  scheduleMode?: RoutineScheduleMode;
  // Spec 185: not sent when the task counts from the last time done (the API sets it).
  startDate?: string;
  // Spec 186 FR 3: the stock items the task takes out when done (the whole list; `[]` removes all; absent = unchanged).
  stockItems?: RoutineStockLinkInput[];
  // Spec 186 FR 6: `AUTO` takes the quantities out by itself, `ASK` asks first (absent = unchanged, `AUTO` on create).
  stockMode?: RoutineStockMode;
  time: TaskTime;
  // Spec 176: 1-5 (family routines only; absent = 2 on create, kept on update).
  weight?: number;
}

// Spec 182 FR 25: the streak and the 30 day rate of an archived task, frozen at its archive date.
export interface RoutineArchivedHistory {
  rate30: null | number;
  streak: number;
}

// Spec 175 FR 1: a family task is assigned to people (173) or to a rotation.
export type RoutineAssignmentMode = "ASSIGNEES" | "ROTATION";

// Spec 176 FR 7: the weekly split of one family (computed by the API on read).
export interface RoutineBalance {
  balance: null | RoutineBalanceStatus;
  familyId: string;
  members: RoutineBalanceMember[];
  readOnly: boolean;
  suggestions: RoutineSuggestion[];
  unassigned: RoutineBalanceUnassigned;
  week: { from: string; phase: RoutineBalancePhase; to: string };
}

export interface RoutineBalanceMember {
  done: number;
  name: string;
  planned: number;
  taskCount: number;
  tasks: RoutineBalanceTask[];
  userId: string;
}

export type RoutineBalancePhase = "CURRENT" | "FUTURE" | "PAST";

export interface RoutineBalanceStatus {
  balanced: boolean;
  mean: number;
  spread: number;
  tolerance: number;
}

export interface RoutineBalanceTask {
  name: string;
  occurrences: number;
  points: number;
  routineId: string;
  routineName: string;
  taskId: string;
  via: "ASSIGNEE" | "ROTATION";
  weight: number;
}

export interface RoutineBalanceUnassigned {
  planned: number;
  tasks: RoutineBalanceUnassignedTask[];
}

export interface RoutineBalanceUnassignedTask {
  assigneeIds: string[];
  name: string;
  occurrences: number;
  points: number;
  routineName: string;
  taskId: string;
  weight: number;
}

// Spec 174 FR 27: the day read. `time` is the task time of the occurrence, `week` is set for TIMES_PER_WEEK only.
export interface RoutineDay {
  date: string;
  items: RoutineOccurrence[];
  previous: RoutineOccurrence[];
  // Spec 179 FR 16: how many OVERDUE past occurrences exist, before the cap of `previous`.
  previousTotal: number;
  // Spec 185 decision 7: the rooms IN USE by the returned items, by `position`.
  rooms: RoutineRoomRef[];
  routines: Record<string, RoutineRef>;
  summary: {
    done: number;
    due: number;
    // Spec 177 FR 20: the pending incoming requests of the readable families (feeds the "Today" nav badge).
    incomingRequests: number;
    // Spec 185 FR 23: distinct maintenance tasks with an overdue unmarked occurrence (the menu badge).
    maintenanceOverdue: number;
    // Spec 179 FR 22: the viewer's own OVERDUE occurrences (owner is the viewer, or personal), today's late ones included.
    myOverdue: number;
    // Spec 189 FR 22: the open redemption requests the viewer can answer (the "Points" menu badge); absent with points off.
    pointsRequestsToAnswer?: number;
    skipped: number;
  };
  // The user's zone (additive to the spec contract); absent from an older API, then the device zone is used.
  timeZone?: string;
  today: string;
  upcoming: RoutineOccurrence[];
  weekGoals: RoutineOccurrence[];
}

export type RoutineDayPeriod = "AFTERNOON" | "EVENING" | "MORNING";

export interface RoutineDetail {
  archivedTasks: ArchivedRoutineTask[];
  // Spec 190 FR 23: the comments of the routine, for the delete confirmation; 0 from an older API.
  commentCount: number;
  item: RoutineSummary;
  // Spec 187 FR 20: the finance rows linked to the routine (the delete confirmation); 0 from an older API.
  linkedExpenseCount: number;
  // Spec 174 FR 29: the marks of the routine, for the delete confirmation.
  markCount: number;
  // Spec 180 decision 10: the viewer muted the notices of this routine (the detail bell).
  muted: boolean;
  tasks: RoutineTask[];
}

export type RoutineFrequencyKind = "INTERVAL" | "ONCE" | "TIMES_PER_WEEK";

// Spec 185 FR 18: the computed choice of a task; `automatic` = `value` is the default, not the owner's choice.
export interface RoutineMaintenanceChoice {
  automatic: boolean;
  value: boolean;
}

export type RoutineMarkStatus = "DONE" | "SKIPPED";

export interface RoutineOccurrence {
  // Spec 177 FR 2: the viewer may ask for this occurrence to be taken or swapped (the API decides).
  canRequest: boolean;
  // Spec 190 FR 12: the comments of the occurrence; absent when there are none.
  comments?: OccurrenceComments;
  dueDate: string;
  // Spec 188 FR 13: the planned value chip; null without a plan (or an older API).
  expensePlan?: null | RoutineExpensePlanSummary;
  // Spec 191 FR 16: the goal of the day and what was logged (goal tasks only).
  goal?: RoutineOccurrenceGoal;
  // Spec 185 FR 18: the task is maintenance (day and week reads; false on the overdue read).
  maintenance: boolean;
  mark: null | RoutineTaskMark;
  // Spec 179 decision 1: the day an unmarked INTERVAL occurrence becomes MISSED (the client flips at midnight); null otherwise.
  missedOn: null | string;
  // Spec 177 FR 4: the per-date override of the owner, when there is one.
  override: null | RoutineOccurrenceOverride;
  // Spec 177 FR 1: who has it after the per-date overrides; null when nobody has it.
  ownerUserId: null | string;
  // Spec 189 FR 9: the points the mark earns (unmarked) or earned (marked); only family tasks of a family with points on.
  points?: number;
  // Spec 177 FR 20: the viewer's outgoing request on this occurrence (main side), when there is one.
  request: null | RoutineOccurrenceRequest;
  // Spec 185 FR 1: the room of the task, null = no room.
  roomId: null | string;
  routineId: string;
  state: RoutineOccurrenceState;
  // Spec 186 FR 17: the stock items the task takes out (empty = none; an older API sends none).
  stockItems: RoutineStockLinkLite[];
  stockMode: RoutineStockMode;
  task: {
    assigneeIds: string[];
    // Spec 175 (additive day fields): the mode, the rotation unit and the next due date with its turn (OCCURRENCE only).
    assignmentMode: RoutineAssignmentMode;
    frequencyKind: RoutineFrequencyKind;
    name: string;
    rotationNext: null | { date: string; userId: string };
    rotationUnit: null | RoutineRotationUnit;
    time: TaskTime;
    // Spec 177: the weight of the task (the change-owner modal shows the load move).
    weight: number;
  };
  taskId: string;
  // Spec 175 FR 8: whose turn it is on the due date (the stored one when marked); null on ASSIGNEES tasks.
  turnUserId: null | string;
  week: null | { done: number; target: number };
}

export interface RoutineOccurrenceOverride {
  changedById: null | string;
  previousUserId: null | string;
  source: RoutineTurnOverrideSource;
  userId: string;
}

export interface RoutineOccurrenceRequest {
  expiresAt: string;
  id: string;
  kind: RoutineSwapKind;
  nobodyLeft: boolean;
  refusedById: null | string;
  status: RoutineSwapStatus;
  targetUserId: null | string;
}

export type RoutineOccurrenceState =
  | "DONE"
  | "MISSED"
  | "OVERDUE"
  | "PENDING"
  | "SKIPPED";

export interface RoutineOverdue {
  alerts: RoutineTurnAlert[];
  counts: {
    byUser: Record<string, number>;
    mine: number;
    missed: number;
    total: number;
    unassigned: number;
  };
  markWindowStart: string;
  missed: RoutineOverdueItem[];
  overdue: RoutineOverdueItem[];
  people: RoutineOverduePerson[];
  rooms: RoutineRoomRef[];
  routines: Record<string, RoutineRef>;
  timeZone?: string;
  today: string;
}

// Spec 179: an item of the overdue read; `missedBy` says why it is (or will be) missed.
export type RoutineOverdueItem = RoutineOccurrence & {
  missedBy: "DAYS_LIMIT" | "NEXT_OCCURRENCE" | null;
};

export interface RoutineOverduePerson {
  kind: "MEMBER" | "VIEWER";
  name: string;
  userId: string;
}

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

// Spec 175 FR 3-5: the stored rotation; the turn of a date is computed from it (`routineRotationTurn`).
export interface RoutineRotation {
  anchorDate: string;
  anchorPosition: number;
  memberIds: string[];
  unit: RoutineRotationUnit;
}

// The rotation sent on a task write; the server sets the anchor.
export interface RoutineRotationInput {
  memberIds: string[];
  startMemberId?: string;
  unit: RoutineRotationUnit;
}

export type RoutineRotationUnit = "MONTH" | "OCCURRENCE" | "WEEK";

// Spec 185 FR 10: a task follows the calendar (173) or opens its next date a period after the day it was done.
export type RoutineScheduleMode = "CALENDAR" | "FROM_LAST_DONE";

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

// Spec 176 FR 8: move one single-assignee task to a lighter member.
export interface RoutineSuggestion {
  fromUserId: string;
  occurrences: number;
  points: number;
  routineName: string;
  spreadAfter: number;
  spreadBefore: number;
  taskId: string;
  taskName: string;
  toUserId: string;
  weight: number;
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

export type RoutineSwapKind = "PASS" | "SWAP";

// Spec 177 FR 7: one occurrence offered in a request (also a row of the swap options).
export interface RoutineSwapOccurrence {
  dueDate: string;
  routineId: string;
  routineName: string;
  taskId: string;
  taskName: string;
  time: TaskTime;
  weight: number;
}

export interface RoutineSwapPerson {
  id: string;
  name: string;
}

// Spec 177 FR 7-14: a request to take an occurrence (PASS) or to trade two (SWAP).
export interface RoutineSwapRequest {
  createdAt: string;
  expiresAt: string;
  familyId: string;
  id: string;
  kind: RoutineSwapKind;
  message: null | string;
  // OPEN to the family and every eligible member refused.
  nobodyLeft: boolean;
  occurrence: RoutineSwapOccurrence;
  // Null when the requester left.
  requester: null | RoutineSwapPerson;
  resolvedAt: null | string;
  resolvedBy: null | RoutineSwapPerson;
  status: RoutineSwapStatus;
  swapOccurrence: null | RoutineSwapOccurrence;
  // Null = open to the family (PASS) or the target left.
  target: null | RoutineSwapPerson;
}

export interface RoutineSwapRequests {
  incoming: RoutineSwapRequest[];
  outgoing: RoutineSwapRequest[];
}

export type RoutineSwapResolution =
  | "BY_REQUESTER"
  | "MARKED"
  | "MEMBER_LEFT"
  | "SUPERSEDED"
  | "TASK_EDITED"
  | "TIME";

export type RoutineSwapStatus =
  | "ACCEPTED"
  | "CANCELLED"
  | "EXPIRED"
  | "OPEN"
  | "REFUSED";

export interface RoutineTask {
  archivedAt: null | string;
  assigneeIds: string[];
  assignmentMode: RoutineAssignmentMode;
  // Spec 190 FR 23: the comments of the task, for the delete confirmation (the detail read only; 0 otherwise).
  commentCount: number;
  endDate: null | string;
  // Spec 188: the plan the task drives; null without one.
  expensePlan?: null | RoutineExpensePlan;
  frequency: TaskFrequency;
  // Spec 191: the daily quantity goal; absent without one.
  goal?: RoutineTaskGoal;
  // Spec 182: the streak and the 30 day rate (the detail read only; null otherwise and for ONCE).
  history: null | RoutineTaskHistorySummary;
  id: string;
  // Spec 185 FR 14: the day typed for "last time done before using the app".
  lastDoneBefore: null | string;
  // Spec 187 FR 20: the finance rows linked to the task (the detail read only; 0 otherwise).
  linkedExpenseCount: number;
  // Spec 185 FR 18: the stored choice or the computed default.
  maintenance: RoutineMaintenanceChoice;
  // Spec 174 FR 29: the marks of the task, for the delete confirmation.
  markCount: number;
  name: string;
  // Spec 185 FR 11: the open date of a task counting from the last time done; null for a calendar task.
  nextDueDate: null | string;
  notes: null | string;
  // Spec 185 FR 1: null = no room.
  roomId: null | string;
  // Spec 175: null on ASSIGNEES tasks.
  rotation: null | RoutineRotation;
  routineId: string;
  // Spec 182 FR 26: the day the due dates last changed (frequency or start date); null = never.
  scheduleChangedOn: null | string;
  scheduleMode: RoutineScheduleMode;
  startDate: string;
  // Spec 186: the items the task takes out of the stock when done, in link order, and how.
  stockItems: RoutineStockLink[];
  stockMode: RoutineStockMode;
  time: TaskTime;
  // Spec 176: 1-5, default 2 (personal tasks always carry 2).
  weight: number;
}

// Spec 182 FR 25: the chips of the routine detail; `streakCapped` = "12 months+". Null for a ONCE task.
export interface RoutineTaskHistorySummary {
  rate30: null | number;
  streak: number;
  streakCapped: boolean;
}

export interface RoutineTaskMark {
  doneById: null | string;
  doneOn: string;
  id: string;
  markedAt: string;
  markedById: null | string;
  // Spec 185 FR 13: the optional note of a DONE mark (up to 200 characters).
  note: null | string;
  skipReason: null | string;
  skipReasonKey: null | RoutineSkipReason;
  status: RoutineMarkStatus;
  // Spec 175 FR 12: whose turn it was when the mark was first written; null on ASSIGNEES tasks and for a former member.
  turnUserId: null | string;
  // Spec 176 FR 3: the weight the task had when the mark was written; null on personal tasks and older marks.
  weight: null | number;
}

// Spec 177 `GET /routines/tasks/:taskId/turns`: the task and its due dates with owner, override and request.
export interface RoutineTaskTurns {
  items: RoutineTurnRow[];
  task: {
    familyId: string;
    id: string;
    name: string;
    routineId: string;
    routineName: string;
    time: TaskTime;
    weight: number;
  };
}

export type RoutineTimeKind = "ANY" | "EXACT" | "PERIOD";

// Spec 179 FR 17-21: "<person> did not do the last N times" of one task.
export interface RoutineTurnAlert {
  count: number;
  dueDates: string[];
  routineId: string;
  taskId: string;
  taskName: string;
  userId: string;
}

// Spec 174 FR 15-16: a done mark (as the user or for a member) or a skip with an optional reason.
// Spec 177 FR 4: a stored per-date change of the owner.
export interface RoutineTurnOverride {
  changedAt: string;
  changedById: null | string;
  dueDate: string;
  previousUserId: null | string;
  reason: null | string;
  source: RoutineTurnOverrideSource;
  taskId: string;
  userId: string;
}

export type RoutineTurnOverrideSource = "DIRECT" | "REQUEST";

export interface RoutineTurnRow {
  canRequest: boolean;
  dueDate: string;
  override: null | RoutineTurnOverride;
  ownerUserId: null | string;
  request: null | RoutineSwapRequest;
}

// Spec 178 section 7: the week read (Monday to Sunday). Totals are computed by the client.
export interface RoutineWeek {
  // Spec 179 decision 4: the turn alerts, relative to today (not to the viewed week).
  alerts: RoutineTurnAlert[];
  days: string[];
  items: RoutineWeekItem[];
  people: RoutineWeekPerson[];
  rooms: RoutineRoomRef[];
  routines: Record<string, RoutineRef>;
  showUnassigned: boolean;
  timeZone?: string;
  today: string;
  week: string;
  weekGoals: RoutineWeekGoal[];
}

// Spec 178 FR 11: the "X times per week" band of one row.
export interface RoutineWeekGoal {
  done: number;
  // Spec 179 FR 16a: `target - done` once the week ended with a shortfall; null otherwise.
  missed: null | number;
  routineId: string;
  rowUserId: null | string;
  target: number;
  task: { frequencyKind: "TIMES_PER_WEEK"; name: string };
  taskId: string;
}

// Spec 178 FR 4: a day-read occurrence plus the row it sits in (`null` = "No fixed owner").
export type RoutineWeekItem = RoutineOccurrence & { rowUserId: null | string };

export interface RoutineWeekPerson {
  kind: RoutineWeekPersonKind;
  name: string;
  userId: string;
}

// Spec 178 FR 3-6: the people of the week grid, in row order (the API sorts them).
export type RoutineWeekPersonKind = "FORMER_MEMBER" | "MEMBER" | "VIEWER";

export type SetMarkInput =
  | {
      // Spec 190 FR 10: the comment written together with the mark (the same transaction).
      comment?: { body: string };
      // Spec 186 FR 9: what to take out of the stock (absent = the link quantities).
      consumption?: RoutineConsumptionInput[];
      doneById?: string;
      // Spec 185 FR 12: the day it was really done (counting from the last time done only), default today.
      doneOn?: string;
      // Spec 185 FR 13: up to 200 characters; `null` clears it.
      note?: null | string;
      status: "DONE";
    }
  | {
      // Spec 190 FR 10: the comment written together with the skip (the same transaction).
      comment?: { body: string };
      skipReason?: string;
      skipReasonKey?: RoutineSkipReason;
      status: "SKIPPED";
    };

export interface SkipBatchInput {
  dueDates: string[];
  skipReason?: string;
  skipReasonKey?: RoutineSkipReason;
  taskId: string;
}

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

export type UpdateRoutineTaskInput = Partial<
  Omit<CreateRoutineTaskInput, "rotation">
> & {
  archived?: boolean;
  // Spec 176 FR 10: the assignees the client saw; a different current set answers 409 TASK_ASSIGNEES_CHANGED.
  expectedAssigneeIds?: string[];
  // Spec 175: a rotation replaces the old one in full; `null` switches the task back to ASSIGNEES.
  rotation?: null | RoutineRotationInput;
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
// Spec 175 FR 3: 2-20 ordered members.
export const ROUTINE_ROTATION_MIN_MEMBERS = 2;
export const ROUTINE_ROTATION_MAX_MEMBERS = 20;
export const ROUTINE_ROTATION_UNITS: RoutineRotationUnit[] = [
  "OCCURRENCE",
  "WEEK",
  "MONTH",
];
export const ROUTINE_NAME_MAX = 60;
export const ROUTINE_DESCRIPTION_MAX = 500;
export const ROUTINE_TASK_NAME_MAX = 80;
export const ROUTINE_TASK_NOTES_MAX = 1000;
// Spec 173 FR 9: the start date range.
export const ROUTINE_MIN_DATE = "2000-01-01";
export const ROUTINE_MAX_DATE = "2100-12-31";

// Spec 174 FR 15 and 11: the skip text limit and the mark window around today (mirror of the API constants).
export const ROUTINE_SKIP_REASON_MAX = 200;
// Spec 185: the mark note (mirror of the API `ROUTINE_MARK_NOTE_MAX`) and how far back "last time done" may go.
export const ROUTINE_MARK_NOTE_MAX = 200;
export const ROUTINE_LAST_DONE_MAX_YEARS = 10;
export const ROUTINE_MARK_WINDOW_DAYS = 7;
// Spec 179: an unmarked INTERVAL occurrence is missed at the next due date or after this many days (mirror of the API).
export const ROUTINE_MISSED_AFTER_DAYS = 7;
export const ROUTINE_SKIP_BATCH_MAX = 14;
// Spec 177: how far ahead a request or a direct change reaches, and the note/reason limit (mirror of the API constants).
export const SWAP_REQUEST_DAYS_AHEAD = 14;
export const SWAP_MESSAGE_MAX = 200;
export const ROUTINE_SKIP_REASONS: RoutineSkipReason[] = [
  "NO_TIME",
  "NOT_NEEDED",
  "TRAVELING",
];

// Spec 182: the history of one task (`GET /routines/tasks/:taskId/history`).
export type RoutineHistoryAction = "MARK_DONE" | "SKIP" | "UNDO";

export interface RoutineHistoryDay {
  actions: RoutineHistoryAction[];
  // Spec 190 FR 12: the comments of the day; absent when there are none.
  comments?: OccurrenceComments;
  date: string;
  // Spec 182 FR 7: how many days before its due date the mark was made (0 = not ahead).
  daysEarly: number;
  // Spec 185 FR 19: how many days after the due date it was done (counting from the last time done); null = on time.
  daysLate: null | number;
  // Spec 191 FR 19: the goal stored on the day and what was logged (goal tasks and days with entries only).
  goal?: RoutineOccurrenceGoal;
  kind: "DUE" | "OFF_SCHEDULE";
  mark: null | RoutineHistoryMark;
  ownerUserId: null | string;
  reason: "BEFORE_SCHEDULE_CHANGE" | "NOT_DUE" | null;
  state: RoutineOccurrenceState;
}

export interface RoutineHistoryDoer {
  count: number;
  former: boolean;
  name: string;
  userId: null | string;
}

export interface RoutineHistoryMark {
  doneById: null | string;
  doneOn: string;
  markedAt: string;
  markedById: null | string;
  note: null | string;
  skipReason: null | string;
  skipReasonKey: null | RoutineSkipReason;
  status: RoutineMarkStatus;
  turnUserId: null | string;
}

export type RoutineHistoryPeriod = "12M" | "30D" | "90D";

export interface RoutineHistoryPerson {
  kind: "MEMBER" | "VIEWER";
  name: string;
}

export interface RoutineHistoryStats {
  closedInLookback: number;
  coveredCount: null | number;
  doers: null | RoutineHistoryDoer[];
  period: {
    cutByCountFrom: boolean;
    done: number;
    from: string;
    key: RoutineHistoryPeriod;
    missed: number;
    rate: null | number;
    skipped: number;
    to: string;
    unit: "OCCURRENCE" | "WEEK";
  };
  record: {
    capped: boolean;
    from: null | string;
    length: number;
    to: null | string;
  };
  streak: {
    brokenOn: null | string;
    capped: boolean;
    current: number;
    since: null | string;
  };
}

// Spec 180: `GET|PUT /routines/:id/notices`, the data of the "Routine notices" modal.
export interface RoutineNotices {
  muted: boolean;
  quiet: null | { end: string; start: string };
  routine: {
    id: string;
    name: string;
    ownerName: string;
    ownerType: OwnerType;
  };
  timeZone: string;
  types: RoutineNoticeType[];
  upcoming: RoutineNoticeUpcoming[];
}

export type RoutineNoticeSkipped = "QUIET_HOURS" | "SWAPPED_AWAY";

// Spec 180: `GET /routines/notices/today`, the settings preview "Today you would receive".
export interface RoutineNoticesToday {
  items: RoutineNoticeTodayItem[];
}

export interface RoutineNoticeTodayItem {
  count: number;
  kind: RoutineNoticeTodayKind;
  time: string;
  title: string;
  type: NotificationType;
}

export type RoutineNoticeTodayKind = "LATE" | "REMINDER" | "SUMMARY";

export interface RoutineNoticeType {
  enabled: boolean;
  type: NotificationType;
}

export interface RoutineNoticeUpcoming {
  dueDate: string;
  skipped: null | RoutineNoticeSkipped;
  takenBy: null | { id: string; name: string };
  taskId: string;
  taskName: string;
  time: string;
  whose: RoutineNoticeWhose;
}

// Spec 180: who an upcoming reminder is for, and why a row is greyed out.
export type RoutineNoticeWhose = "ANY_MEMBER" | "MINE" | "PERSONAL" | "SEVERAL";

export interface RoutineTaskHistory {
  countFrom: string;
  days: RoutineHistoryDay[];
  // Spec 191 FR 19: the 30 day chart of a goal task (absent for a task that never had a goal).
  goalSeries?: RoutineGoalSeries;
  month: string;
  people: Record<string, RoutineHistoryPerson>;
  range: { firstMonth: string; lastMonth: string };
  routine: RoutineRef & { id: string };
  stats: null | RoutineHistoryStats;
  task: RoutineTask & { archivedOn: null | string };
  timeZone: string;
  today: string;
}

// Spec 183: the weekly / monthly report (`GET /routines/report`) and the occurrences of one person
// (`GET /routines/report/person/:userKey`). The client renders the API numbers; it never recomputes them.
export const REPORT_LOOKBACK_MONTHS = 12;
export const REPORT_PERSON_LIMIT = 500;

export type RoutinePersonFilter = "ALL" | "COVERED" | "MISSED" | "SKIPPED";

export interface RoutinePersonItem {
  daysEarly: null | number;
  doneById: null | string;
  dueDate: string;
  ownerUserId: null | string;
  relation: RoutinePersonRelation;
  routineColor: string;
  routineIcon: string;
  routineId: string;
  routineName: string;
  skipReason: null | string;
  skipReasonKey: null | string;
  state: "DONE" | "MISSED" | "SKIPPED";
  taskId: string;
  taskName: string;
}

export type RoutinePersonRelation =
  | "BY_OTHER_ON_TURN"
  | "IN_PLACE_OF"
  | "OWN"
  | "UNOWNED";

export interface RoutinePersonReport {
  counts: { all: number; covered: number; missed: number; skipped: number };
  items: RoutinePersonItem[];
  people: Record<string, { kind: "MEMBER" | "VIEWER"; name: null | string }>;
  period: Omit<RoutineReportPeriod, "range">;
  person: RoutineReportPerson & { fairShare: null | number };
  timeZone?: string;
  today: string;
  truncated: boolean;
}

export interface RoutineReport {
  fairShare: null | number;
  hasRoutines: boolean;
  highlights: RoutineReportHighlights;
  overview: RoutineReportCounts & {
    previous: RoutineReportCounts;
    rateDelta: null | number;
  };
  owners: { id: string; name: null | string; type: OwnerType }[];
  people: RoutineReportPerson[];
  period: RoutineReportPeriod;
  previous: { end: string; start: string };
  routines: RoutineReportRoutine[];
  series: RoutineReportBucket[];
  timeZone?: string;
  today: string;
  unowned: null | { hasTasks: boolean; missed: number; skipped: number };
}

export interface RoutineReportAlert {
  count: number;
  endedById: null | string;
  endedOn: null | string;
  endedState: "DONE" | "SKIPPED" | null;
  from: string;
  name: string;
  taskId: string;
  to: string;
  userId: null | string;
}

export interface RoutineReportBucket {
  done: number;
  from: string;
  future: boolean;
  missed: number;
  to: string;
}

export interface RoutineReportCounts {
  done: number;
  missed: number;
  rate: null | number;
  skipped: number;
}

export interface RoutineReportHighlights {
  alerts: RoutineReportAlert[];
  mostMissed: RoutineReportMostMissed[];
  streaks: RoutineReportStreak[];
}

export type RoutineReportKind = "MONTH" | "WEEK";

export interface RoutineReportMostMissed {
  missed: number;
  name: string;
  routineId: string;
  taskId: string;
}

export interface RoutineReportPeriod {
  countUntil: string;
  current: boolean;
  end: string;
  kind: RoutineReportKind;
  range: { first: string; last: string };
  start: string;
}

export interface RoutineReportPerson {
  coveredByOthers: null | number;
  coveredOthers: null | number;
  done: number;
  kind: RoutineReportPersonKind;
  load: null | number;
  missed: number;
  name: null | string;
  ownDone: number;
  rate: null | number;
  skipped: number;
  userId: null | string;
  // The user id, or the `formerKey` of a former member: the key of the person route and of the card.
  userKey: string;
}

export type RoutineReportPersonKind = "FORMER_MEMBER" | "MEMBER" | "VIEWER";

export interface RoutineReportRoutine {
  archived: boolean;
  color: string;
  done: number;
  icon: string;
  id: string;
  missed: number;
  name: string;
  owner: { id: string; type: OwnerType };
  rate: null | number;
  skipped: number;
}

export interface RoutineReportStreak {
  capped: boolean;
  length: number;
  name: string;
  routineId: string;
  taskId: string;
  unit: "OCCURRENCE" | "WEEK";
}
