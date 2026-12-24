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
import { RoutineHome } from "@domain/entities/routine/RoutineHomeEntities";
import {
  RoutineTemplateDetail,
  RoutineTemplateItem,
  RoutineTemplates,
  SaveAsTemplateInput,
  TemplateTaskInput,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export interface AddTemplateTasksParams {
  routineId: string;
  tasks: TemplateTaskInput[];
}

export interface AddTemplateTasksResult {
  created: number;
  items: RoutineTask[];
  skipped: string[];
}

// Spec 184 FR 13: the routine and its ticked tasks in one request (`templateName` is for the activity history only).
export type CreateRoutineFromTemplateParams = CreateRoutineParams & {
  tasks: TemplateTaskInput[];
  templateName?: string;
};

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

// Spec 177 FR 7: `targetUserId: null` is "the whole family" (PASS), always sent; a SWAP adds the counterpart.
export interface CreateSwapRequestParams {
  dueDate: string;
  kind: RoutineSwapKind;
  message?: string;
  swapDueDate?: string;
  swapTaskId?: string;
  targetUserId: null | string;
  taskId: string;
}

export interface DeleteMarkParams {
  dueDate: string;
  taskId: string;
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

// Spec 173 section 7: the routines API is the only source (React Query caches the reads).
export type RoutineRepository = {
  // Spec 177 FR 12: the acceptor gets the request and the overrides it wrote.
  acceptSwapRequest(id: string): Promise<SwapRequestResult>;
  // Spec 184 FR 25: `skipped` lists the names that already existed (never created twice).
  addTemplateTasks(
    params: AddTemplateTasksParams,
  ): Promise<AddTemplateTasksResult>;
  cancelSwapRequest(id: string): Promise<RoutineSwapRequest>;
  createRoutine(params: CreateRoutineParams): Promise<RoutineSummary>;
  createRoutineFromTemplate(
    params: CreateRoutineFromTemplateParams,
  ): Promise<{ item: RoutineSummary; taskCount: number }>;
  createRoutineTask(params: CreateRoutineTaskParams): Promise<RoutineTask>;
  createSwapRequest(
    params: CreateSwapRequestParams,
  ): Promise<RoutineSwapRequest>;
  deleteMark(params: DeleteMarkParams): Promise<void>;
  deleteRoutine(id: string): Promise<void>;
  deleteRoutineTask(id: string): Promise<void>;
  deleteRoutineTemplate(id: string): Promise<void>;
  getBalance(params: GetRoutineBalanceParams): Promise<RoutineBalance>;
  getDay(params: GetRoutineDayParams): Promise<RoutineDay>;
  getRoutine(id: string): Promise<RoutineDetail>;
  // Spec 180: the modal data of one routine, and the settings preview of the day.
  getRoutineHome(params: GetRoutineHomeParams): Promise<RoutineHome>;
  getRoutineNotices(routineId: string): Promise<RoutineNotices>;
  getRoutineNoticesToday(): Promise<RoutineNoticesToday>;
  getRoutineOverdue(params: GetRoutineOverdueParams): Promise<RoutineOverdue>;
  getRoutinePersonReport(
    params: GetRoutinePersonReportParams,
  ): Promise<RoutinePersonReport>;
  getRoutineReport(params: GetRoutineReportParams): Promise<RoutineReport>;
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
  refuseSwapRequest(id: string): Promise<RoutineSwapRequest>;
  saveRoutineAsTemplate(
    params: SaveRoutineAsTemplateParams,
  ): Promise<RoutineTemplateItem>;
  setMark(params: SetMarkParams): Promise<RoutineOccurrence>;
  // Spec 177 FR 15: `null` = back to the computed owner.
  setOccurrenceOwner(
    params: SetOccurrenceOwnerParams,
  ): Promise<null | RoutineTurnOverride>;
  // Spec 180 FR 17: mute or unmute the notices of one routine for the viewer.
  setRoutineNoticesMute(
    params: SetRoutineNoticesMuteParams,
  ): Promise<RoutineNotices>;
  // Spec 179 FR 14: skip several dates of one task, all or nothing.
  skipTaskMarksBatch(params: SkipBatchInput): Promise<RoutineOccurrence[]>;
  updateRoutine(params: UpdateRoutineParams): Promise<RoutineSummary>;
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

export interface SetOccurrenceOwnerParams {
  dueDate: string;
  reason?: string;
  taskId: string;
  userId: string;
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

// `archived` and a move (`ownerType` + `ownerId`) travel alone, as the API requires.
export interface UpdateRoutineParams {
  archived?: boolean;
  color?: string;
  description?: null | string;
  icon?: string;
  id: string;
  name?: string;
  ownerId?: string;
  ownerType?: OwnerType;
}

export type UpdateRoutineTaskParams = UpdateRoutineTaskInput & {
  id: string;
};

export interface UpdateRoutineTemplateParams {
  description?: null | string;
  id: string;
  name?: string;
}
