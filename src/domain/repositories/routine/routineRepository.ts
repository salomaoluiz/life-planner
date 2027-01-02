import {
  RoutineCommentThread,
  RoutineOccurrenceComment,
} from "@domain/entities/routine/RoutineCommentEntities";
import {
  CreateRoutineTaskInput,
  RoutineBalance,
  RoutineDay,
  RoutineDetail,
  RoutineHistoryPeriod,
  RoutineNotices,
  RoutineNoticesToday,
  RoutineOccurrence,
  RoutineOverdue,
  RoutinePersonFilter,
  RoutinePersonReport,
  RoutineReport,
  RoutineReportKind,
  RoutinesPage,
  RoutineSummary,
  RoutineSwapKind,
  RoutineSwapOccurrence,
  RoutineSwapRequest,
  RoutineSwapRequests,
  RoutineTask,
  RoutineTaskHistory,
  RoutineTaskTurns,
  RoutineTurnOverride,
  RoutineWeek,
  SetMarkInput,
  SkipBatchInput,
  UpdateRoutineTaskInput,
} from "@domain/entities/routine/RoutineEntities";
import {
  ChangeRoutineExpenseTaskInput,
  GetRoutineExpenseCandidatesParams,
  GetRoutineExpensesParams,
  LinkRoutineExpensesInput,
  LinkRoutineExpensesResult,
  RoutineExpenseCandidatesPage,
  RoutineExpensePage,
  UnlinkRoutineExpenseInput,
} from "@domain/entities/routine/RoutineExpenseEntities";
import { RoutineMarkExpense } from "@domain/entities/routine/RoutineExpensePlanEntities";
import {
  RoutineGoalDay,
  RoutineGoalDayView,
  RoutineGoalEntry,
} from "@domain/entities/routine/RoutineGoalEntities";
import { RoutineHome } from "@domain/entities/routine/RoutineHomeEntities";
import { RoutineMaintenance } from "@domain/entities/routine/RoutineMaintenanceEntities";
import {
  RoutinePointsGoal,
  RoutinePointsLedgerPage,
  RoutinePointsOverview,
  RoutineRedemption,
  RoutineReward,
} from "@domain/entities/routine/RoutinePointsEntities";
import {
  CreateRoutineRoomInput,
  ReorderRoutineRoomsInput,
  RoutineRoom,
  RoutineRooms,
  UpdateRoutineRoomInput,
} from "@domain/entities/routine/RoutineRoomEntities";
import {
  RoutineConsumption,
  RoutineRestored,
  RoutineStockLinkCleared,
} from "@domain/entities/routine/RoutineStockEntities";
import {
  RoutineTemplateDetail,
  RoutineTemplateItem,
  RoutineTemplates,
  SaveAsTemplateInput,
  TemplateTaskInput,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 191: one goal day (task + date) and the entry it takes.
export interface AddGoalEntryParams extends GoalDayParams {
  amount: number;
  // One per tap: a retry of the same tap carries the same id (the API answers the stored entry).
  clientId: string;
}

export interface AddGoalEntryResult {
  // What the API answered for the entry; `mark` is the answer of `PUT /marks` for the `DONE` this entry created.
  consumption?: RoutineConsumption[];
  day: RoutineGoalDay;
  entry: RoutineGoalEntry;
  mark?: SetMarkResult;
}

export interface AddTemplateTasksParams {
  // Spec 185: the language of the rooms the batch may seed.
  locale?: string;
  routineId: string;
  tasks: TemplateTaskInput[];
}

export interface AddTemplateTasksResult {
  created: number;
  items: RoutineTask[];
  // Spec 185 FR 25: the names of the rooms the batch created.
  roomsCreated: string[];
  skipped: string[];
}

// Spec 177 FR 7: `targetUserId: null` is "the whole family" (PASS), always sent; a SWAP adds the counterpart.
// Spec 190: one occurrence (task + date).
export interface CommentOccurrenceParams {
  dueDate: string;
  taskId: string;
}

export interface CreateCommentParams extends CommentOccurrenceParams {
  body: string;
}

// Spec 189 section 7.
export interface CreateRewardParams {
  description?: string;
  familyId: string;
  name: string;
  points: number;
}

// Spec 184 FR 13: the routine and its ticked tasks in one request (`templateName` is for the activity history only).
export type CreateRoutineFromTemplateParams = CreateRoutineParams & {
  locale?: string;
  tasks: TemplateTaskInput[];
  templateName?: string;
};

export interface CreateRoutineFromTemplateResult {
  item: RoutineSummary;
  // Spec 185 FR 25: the names of the rooms the template created.
  roomsCreated: string[];
  taskCount: number;
}

export interface CreateRoutineParams {
  color?: string;
  description?: null | string;
  icon?: string;
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export type CreateRoutineTaskParams = CreateRoutineTaskInput & {
  routineId: string;
};

export interface CreateSwapRequestParams {
  dueDate: string;
  kind: RoutineSwapKind;
  message?: string;
  swapDueDate?: string;
  swapTaskId?: string;
  targetUserId: null | string;
  taskId: string;
}

export interface DeleteGoalEntryResult {
  day: RoutineGoalDay;
  // The `DONE` mark of the day went away with the entry.
  undoneMark: boolean;
}

export interface DeleteMarkParams {
  dueDate: string;
  taskId: string;
}

export interface GetPointsLedgerParams {
  cursor?: string;
  familyId: string;
  // YYYY-MM; the current month by default.
  month?: string;
}

// Spec 174 FR 7: a day from today - 7 to today + 7 (the API default is today); `ownerId` narrows to one owner.
// Spec 176 FR 13: one family and one Monday (the API default is the current week).
export interface GetRoutineBalanceParams {
  familyId: string;
  week?: string;
}

export interface GetRoutineDayParams {
  date?: string;
  ownerId?: string;
}

// Spec 181: the Home card read (`ownerIds` empty = every readable owner).
export interface GetRoutineHomeParams {
  ownerIds: string[];
}

// Spec 185 FR 20-23: `roomId` is a room id or `NONE` (tasks without a room); no `ownerId` = every readable owner.
export interface GetRoutineMaintenanceParams {
  ownerId?: string;
  roomId?: string;
}

export interface GetRoutineOverdueParams {
  ownerId?: string;
}

// Spec 183: the occurrences of one person of the report (`userKey` = user id or `formerKey`).
export interface GetRoutinePersonReportParams extends GetRoutineReportParams {
  filter?: RoutinePersonFilter;
  userKey: string;
}

// Spec 183: the weekly / monthly report; `ownerId` is ALL (default), PERSONAL or a family id, `start` a Monday (WEEK) or a
// 1st (MONTH), both defaulting to the current period.
export interface GetRoutineReportParams {
  ownerId?: string;
  period: RoutineReportKind;
  start?: string;
}

// Spec 185 FR 2: the first read of an owner seeds the suggested rooms in `locale`.
export interface GetRoutineRoomsParams {
  locale?: string;
  ownerId: string;
  ownerType?: OwnerType;
}

export interface GetRoutinesParams {
  archived?: boolean;
  cursor?: string;
  ownerId?: string;
}

// Spec 182: the history of one task; `month` (YYYY-MM) and `period` are the API defaults when absent.
export interface GetRoutineTaskHistoryParams {
  month?: string;
  period?: RoutineHistoryPeriod;
  taskId: string;
}

// Spec 184: the app presets come in the language of the app.
export interface GetRoutineTemplatesParams {
  locale: string;
}

// Spec 178 FR 1: one Monday-Sunday week (the API default is the current one); `ownerId` narrows to one owner.
export interface GetRoutineWeekParams {
  ownerId?: string;
  week?: string;
}

// Spec 177 FR 7: the target's occurrences a swap can take (the next 14 days).
export interface GetSwapOptionsParams {
  familyId: string;
  userId: string;
}

// Spec 177 FR 20: the requests of one family (default: every readable family).
export interface GetSwapRequestsParams {
  familyId?: string;
}

// Spec 177 `GET /routines/tasks/:taskId/turns`: default `[today, today + 14]`.
export interface GetTaskTurnsParams {
  from?: string;
  taskId: string;
  to?: string;
}

export interface GoalDayParams {
  dueDate: string;
  taskId: string;
}

export interface MarkCommentsReadParams extends CommentOccurrenceParams {
  lastReadAt: string;
}

export interface RefuseRedemptionParams {
  id: string;
  reason?: string;
}

export interface RequestRedemptionParams {
  note?: string;
  rewardId: string;
}

// `available` is what is left after the reservation.
export interface RequestRedemptionResult {
  available: number;
  item: RoutineRedemption;
}

// Spec 173 section 7: the routines API is the only source (React Query caches the reads).
export type RoutineRepository = {
  // Spec 177 FR 12: the acceptor gets the request and the overrides it wrote.
  acceptSwapRequest(id: string): Promise<SwapRequestResult>;
  // Spec 191: the entries of a goal day (the API runs the auto mark in the same transaction).
  addGoalEntry(params: AddGoalEntryParams): Promise<AddGoalEntryResult>;
  // Spec 184 FR 25: `skipped` lists the names that already existed (never created twice).
  addTemplateTasks(
    params: AddTemplateTasksParams,
  ): Promise<AddTemplateTasksResult>;
  // Spec 189: points and rewards between adults (the 12 routes).
  archiveReward(id: string): Promise<void>;
  cancelRedemption(id: string): Promise<RoutineRedemption>;
  cancelSwapRequest(id: string): Promise<RoutineSwapRequest>;
  // Spec 187: answers how many rows were updated (a plan or series scope touches several).
  changeExpenseTask(params: ChangeRoutineExpenseTaskInput): Promise<number>;
  clearPointsGoal(familyId: string): Promise<void>;
  confirmRedemption(id: string): Promise<RoutineRedemption>;
  // Spec 190: the comments of an occurrence.
  createOccurrenceComment(
    params: CreateCommentParams,
  ): Promise<RoutineOccurrenceComment>;
  createReward(params: CreateRewardParams): Promise<RoutineReward>;
  createRoutine(params: CreateRoutineParams): Promise<RoutineSummary>;
  createRoutineFromTemplate(
    params: CreateRoutineFromTemplateParams,
  ): Promise<CreateRoutineFromTemplateResult>;
  createRoutineRoom(params: CreateRoutineRoomInput): Promise<RoutineRoom>;
  createRoutineTask(params: CreateRoutineTaskParams): Promise<RoutineTask>;
  createSwapRequest(
    params: CreateSwapRequestParams,
  ): Promise<RoutineSwapRequest>;
  deleteGoalEntry(id: string): Promise<DeleteGoalEntryResult>;
  deleteLastGoalEntry(
    params: GoalDayParams,
  ): Promise<DeleteGoalEntryResult & { removedEntryId: string }>;
  deleteMark(params: DeleteMarkParams): Promise<void>;
  deleteOccurrenceComment(id: string): Promise<void>;
  deleteRoutine(id: string): Promise<void>;
  deleteRoutineRoom(id: string): Promise<void>;
  deleteRoutineTask(id: string): Promise<void>;
  deleteRoutineTemplate(id: string): Promise<void>;
  getBalance(params: GetRoutineBalanceParams): Promise<RoutineBalance>;
  getDay(params: GetRoutineDayParams): Promise<RoutineDay>;
  // Spec 187: the candidates of the link modal (suggestions on the first page only).
  getExpenseCandidates(
    params: GetRoutineExpenseCandidatesParams,
  ): Promise<RoutineExpenseCandidatesPage>;
  // Spec 187: the finance rows linked to the routine in one month, with the summary on the first page.
  getExpenses(params: GetRoutineExpensesParams): Promise<RoutineExpensePage>;
  getGoalDay(params: GoalDayParams): Promise<RoutineGoalDayView>;
  getOccurrenceComments(
    params: CommentOccurrenceParams,
  ): Promise<RoutineCommentThread>;
  getPoints(familyId: string): Promise<RoutinePointsOverview>;
  getPointsLedger(
    params: GetPointsLedgerParams,
  ): Promise<RoutinePointsLedgerPage>;
  getRoutine(id: string): Promise<RoutineDetail>;
  // Spec 180: the modal data of one routine, and the settings preview of the day.
  getRoutineHome(params: GetRoutineHomeParams): Promise<RoutineHome>;
  getRoutineMaintenance(
    params: GetRoutineMaintenanceParams,
  ): Promise<RoutineMaintenance>;
  getRoutineNotices(routineId: string): Promise<RoutineNotices>;
  getRoutineNoticesToday(): Promise<RoutineNoticesToday>;
  getRoutineOverdue(params: GetRoutineOverdueParams): Promise<RoutineOverdue>;
  getRoutinePersonReport(
    params: GetRoutinePersonReportParams,
  ): Promise<RoutinePersonReport>;
  getRoutineReport(params: GetRoutineReportParams): Promise<RoutineReport>;
  getRoutineRooms(params: GetRoutineRoomsParams): Promise<RoutineRooms>;
  getRoutines(params: GetRoutinesParams): Promise<RoutinesPage>;
  getRoutineTaskHistory(
    params: GetRoutineTaskHistoryParams,
  ): Promise<RoutineTaskHistory>;
  getRoutineTemplate(id: string): Promise<RoutineTemplateDetail>;
  getRoutineTemplates(
    params: GetRoutineTemplatesParams,
  ): Promise<RoutineTemplates>;
  getRoutineWeek(params: GetRoutineWeekParams): Promise<RoutineWeek>;
  getSwapOptions(
    params: GetSwapOptionsParams,
  ): Promise<RoutineSwapOccurrence[]>;
  getSwapRequests(params: GetSwapRequestsParams): Promise<RoutineSwapRequests>;
  getTaskTurns(params: GetTaskTurnsParams): Promise<RoutineTaskTurns>;
  // Spec 185 FR 4: every room of the owner exactly once; answers the rooms in the new order.
  // Spec 187: links whole groups (a plan, a series, a split) to the routine; `moved` = groups that left another routine.
  linkExpenses(
    params: LinkRoutineExpensesInput,
  ): Promise<LinkRoutineExpensesResult>;
  markOccurrenceCommentsRead(params: MarkCommentsReadParams): Promise<void>;
  refuseRedemption(params: RefuseRedemptionParams): Promise<RoutineRedemption>;
  refuseSwapRequest(id: string): Promise<RoutineSwapRequest>;
  reorderRoutineRooms(params: ReorderRoutineRoomsInput): Promise<RoutineRoom[]>;
  requestRedemption(
    params: RequestRedemptionParams,
  ): Promise<RequestRedemptionResult>;
  saveRoutineAsTemplate(
    params: SaveRoutineAsTemplateParams,
  ): Promise<RoutineTemplateItem>;
  setMark(params: SetMarkParams): Promise<SetMarkResult>;
  // Spec 177 FR 15: `null` = back to the computed owner.
  setOccurrenceOwner(
    params: SetOccurrenceOwnerParams,
  ): Promise<null | RoutineTurnOverride>;
  setPointsEnabled(
    params: SetPointsEnabledParams,
  ): Promise<RoutinePointsOverview>;
  setPointsGoal(params: SetPointsGoalParams): Promise<RoutinePointsGoal>;
  // Spec 180 FR 17: mute or unmute the notices of one routine for the viewer.
  setRoutineNoticesMute(
    params: SetRoutineNoticesMuteParams,
  ): Promise<RoutineNotices>;
  // Spec 179 FR 14: skip several dates of one task, all or nothing.
  skipTaskMarksBatch(params: SkipBatchInput): Promise<RoutineOccurrence[]>;
  // Spec 187: the row stays in Finances without a routine.
  unlinkExpense(params: UnlinkRoutineExpenseInput): Promise<void>;
  updateOccurrenceComment(
    params: WriteCommentParams,
  ): Promise<RoutineOccurrenceComment>;
  updateReward(params: UpdateRewardParams): Promise<RoutineReward>;
  updateRoutine(params: UpdateRoutineParams): Promise<UpdateRoutineResult>;
  updateRoutineRoom(params: UpdateRoutineRoomParams): Promise<RoutineRoom>;
  updateRoutineTask(params: UpdateRoutineTaskParams): Promise<RoutineTask>;
  updateRoutineTemplate(
    params: UpdateRoutineTemplateParams,
  ): Promise<RoutineTemplateItem>;
};

export interface SaveRoutineAsTemplateParams {
  input: SaveAsTemplateInput;
  routineId: string;
}

export interface SetMarkParams {
  dueDate: string;
  input: SetMarkInput;
  taskId: string;
}

// Spec 185 FR 11: `nextDueDate` is the new open date of a task counting from the last time done, null for any other task.
// Spec 186 FR 18: `consumption` is what the mark took out of the stock (one entry per linked item, empty when nothing was
// taken); `restored` is what undoing a done mark (DONE -> SKIPPED) put back, present only when a revert ran.
export type SetMarkResult = RoutineOccurrence & {
  // Spec 190 FR 10: the comment written together with the mark (absent when none).
  comment?: RoutineOccurrenceComment;
  consumption: RoutineConsumption[];
  // Spec 188 FR 8: the unpaid expense the DONE mark created (absent when none).
  expense?: RoutineMarkExpense;
  nextDueDate: null | string;
  restored?: RoutineRestored[];
};

export interface SetOccurrenceOwnerParams {
  dueDate: string;
  reason?: string;
  taskId: string;
  userId: string;
}

export interface SetPointsEnabledParams {
  enabled: boolean;
  familyId: string;
}

export interface SetPointsGoalParams {
  familyId: string;
  points: number;
  reward: string;
}

// Spec 179: the overdue read (`ownerId` narrows to one owner).
export interface SetRoutineNoticesMuteParams {
  muted: boolean;
  routineId: string;
}

export interface SwapRequestResult {
  item: RoutineSwapRequest;
  overrides: RoutineTurnOverride[];
}

// `description: null` clears it.
export interface UpdateRewardParams {
  description?: null | string;
  id: string;
  name?: string;
  points?: number;
}

// `archived` and a move (`ownerType` + `ownerId`) travel alone, as the API requires.
export interface UpdateRoutineParams {
  archived?: boolean;
  color?: string;
  description?: null | string;
  icon?: string;
  id: string;
  // Spec 185 FR 24: the language of the rooms seeded for the family on an owner move.
  locale?: string;
  name?: string;
  ownerId?: string;
  ownerType?: OwnerType;
}

// Spec 185 FR 24: `roomsCleared` = tasks that lost their room on an owner move (0 on any other update).
// Spec 186 FR 24: `stockLinksCleared` = the links dropped on the owner move (empty on any other update).
export type UpdateRoutineResult = RoutineSummary & {
  roomsCleared: number;
  stockLinksCleared: RoutineStockLinkCleared[];
};

export type UpdateRoutineRoomParams = UpdateRoutineRoomInput & { id: string };

export type UpdateRoutineTaskParams = UpdateRoutineTaskInput & {
  id: string;
};

export interface UpdateRoutineTemplateParams {
  description?: null | string;
  id: string;
  name?: string;
}

export interface WriteCommentParams {
  body: string;
  id: string;
}
