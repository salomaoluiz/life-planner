import RoutineBalanceModel from "@data/models/routine/RoutineBalanceModel";
import RoutineCommentModel from "@data/models/routine/RoutineCommentModel";
import RoutineExpenseModel from "@data/models/routine/RoutineExpenseModel";
import RoutineExpensePlanModel from "@data/models/routine/RoutineExpensePlanModel";
import RoutineGoalModel from "@data/models/routine/RoutineGoalModel";
import RoutineHistoryModel from "@data/models/routine/RoutineHistoryModel";
import RoutineHomeModel from "@data/models/routine/RoutineHomeModel";
import RoutineMaintenanceModel from "@data/models/routine/RoutineMaintenanceModel";
import RoutineModel from "@data/models/routine/RoutineModel";
import RoutineNoticesModel from "@data/models/routine/RoutineNoticesModel";
import RoutineOccurrenceModel from "@data/models/routine/RoutineOccurrenceModel";
import RoutineOverdueModel from "@data/models/routine/RoutineOverdueModel";
import RoutinePointsModel from "@data/models/routine/RoutinePointsModel";
import RoutineReportModel from "@data/models/routine/RoutineReportModel";
import RoutineRoomModel from "@data/models/routine/RoutineRoomModel";
import RoutineStockModel from "@data/models/routine/RoutineStockModel";
import RoutineSwapModel from "@data/models/routine/RoutineSwapModel";
import RoutineTaskModel from "@data/models/routine/RoutineTaskModel";
import RoutineTemplateModel from "@data/models/routine/RoutineTemplateModel";
import RoutineWeekModel from "@data/models/routine/RoutineWeekModel";
import { RoutineDatasource } from "@data/repositories/repos/routine/routineDatasource";
import { SetMarkResult } from "@domain/repositories/routine";
import {
  markWriteBody,
  taskWriteBody,
} from "@domain/services/routine/routineInput";
import { api } from "@infrastructure/api";

import handleRoutineApiError from "./routineApiError";

type Json = Record<string, unknown>;

const BASE = "/v1/routines";

interface MarkAnswer {
  comment?: unknown;
  consumption?: unknown;
  expense?: unknown;
  item: Json;
  nextDueDate?: unknown;
  restored?: unknown;
}

function query(values: Record<string, string | undefined>): string {
  const pairs = Object.entries(values)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`);

  return pairs.length > 0 ? `?${pairs.join("&")}` : "";
}

// The answer of `PUT /marks` (also the `mark` of a goal entry that reached the goal).
function toMarkResult(data: MarkAnswer): SetMarkResult {
  return {
    ...RoutineOccurrenceModel.toOccurrence(data.item),
    // Spec 190 FR 10: the comment written together with the mark.
    ...(data.comment
      ? { comment: RoutineCommentModel.toItem(data.comment as Json) }
      : {}),
    // Spec 186: always an array (empty when nothing was taken out); `restored` only when a revert ran.
    consumption: RoutineStockModel.toConsumption(data.consumption),
    // Spec 188 FR 8: only when the mark created an unpaid expense.
    ...(RoutineExpensePlanModel.toMarkExpense(data.expense)
      ? { expense: RoutineExpensePlanModel.toMarkExpense(data.expense) }
      : {}),
    nextDueDate: typeof data.nextDueDate === "string" ? data.nextDueDate : null,
    ...(data.restored === undefined
      ? {}
      : { restored: RoutineStockModel.toRestored(data.restored) }),
  };
}

// Spec 173 section 7. The `tasks/:taskId` routes are separate paths, so `tasks` is never read as a routine id.
export const routineApi: RoutineDatasource = {
  async acceptSwapRequest(id) {
    try {
      const data = await api.post<Json>(`${BASE}/swap-requests/${id}/accept`);

      return {
        item: RoutineSwapModel.toRequest(data.item as Json),
        overrides: ((data.overrides as Json[]) ?? [])
          .map((override) => RoutineSwapModel.toOverride(override))
          .filter((override) => override !== null),
      };
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - acceptSwapRequest",
        id,
      });
    }
  },
  async addGoalEntry({ amount, clientId, dueDate, taskId }) {
    try {
      const data = await api.post<Json>(
        `${BASE}/tasks/${taskId}/goal-days/${dueDate}/entries`,
        { amount, clientId },
      );
      const day = RoutineGoalModel.toDay(data.day);
      const entry = RoutineGoalModel.toEntry(data.entry);

      if (!day || !entry) {
        throw new Error("Malformed goal entry answer");
      }

      return {
        ...(data.mark ? { mark: toMarkResult(data.mark as MarkAnswer) } : {}),
        ...(Array.isArray(data.consumption)
          ? { consumption: RoutineStockModel.toConsumption(data.consumption) }
          : {}),
        day,
        entry,
      };
    } catch (error) {
      return handleRoutineApiError(
        error,
        {
          datasource: "RoutineDatasource - addGoalEntry",
          dueDate,
          taskId,
        },
        { amount },
      );
    }
  },
  async addTemplateTasks({ locale, routineId, tasks }) {
    try {
      const data = await api.post<Json>(`${BASE}/${routineId}/tasks/batch`, {
        ...(locale === undefined ? {} : { locale }),
        tasks: tasks.map((task) => taskWriteBody(task)),
      });

      return {
        created: Number(data.created ?? 0),
        items: ((data.items as Json[]) ?? []).map((item) =>
          RoutineTaskModel.toTask(item),
        ),
        roomsCreated: ((data.roomsCreated as unknown[]) ?? []).map(String),
        skipped: ((data.skipped as unknown[]) ?? []).map(String),
      };
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - addTemplateTasks", routineId },
        { tasks },
      );
    }
  },
  async archiveReward(id) {
    try {
      await api.delete(`${BASE}/rewards/${id}`);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - archiveReward",
        id,
      });
    }
  },
  async cancelRedemption(id) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/redemptions/${id}/cancel`,
      );

      return RoutinePointsModel.toRedemption(data.item);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - cancelRedemption",
        id,
      });
    }
  },
  async cancelSwapRequest(id) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/swap-requests/${id}/cancel`,
      );

      return RoutineSwapModel.toRequest(data.item);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - cancelSwapRequest",
        id,
      });
    }
  },
  async changeExpenseTask({ routineId, rowId, scope, taskId }) {
    try {
      const data = await api.patch<Json>(
        `${BASE}/${routineId}/expense-links/${rowId}${query({ scope })}`,
        { taskId },
      );

      return Number(data.updated ?? 0);
    } catch (error) {
      return handleRoutineApiError(
        error,
        {
          datasource: "RoutineDatasource - changeExpenseTask",
          routineId,
          rowId,
        },
        { taskId },
      );
    }
  },
  async clearPointsGoal(familyId) {
    try {
      await api.delete(`${BASE}/points/goal${query({ familyId })}`);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - clearPointsGoal",
        familyId,
      });
    }
  },
  async confirmRedemption(id) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/redemptions/${id}/confirm`,
      );

      return RoutinePointsModel.toRedemption(data.item);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - confirmRedemption",
        id,
      });
    }
  },
  async createOccurrenceComment({ body, dueDate, taskId }) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/tasks/${taskId}/occurrences/${dueDate}/comments`,
        { body },
      );

      return RoutineCommentModel.toItem(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        {
          datasource: "RoutineDatasource - createOccurrenceComment",
          dueDate,
          taskId,
        },
        { body },
      );
    }
  },
  async createReward(body) {
    try {
      const data = await api.post<{ item: Json }>(`${BASE}/rewards`, body);

      return RoutinePointsModel.toReward(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - createReward" },
        { ...body },
      );
    }
  },
  async createRoutine(body) {
    try {
      const data = await api.post<{ item: Json }>(BASE, { ...body });

      return RoutineModel.toSummary(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - createRoutine" },
        { ...body },
      );
    }
  },
  async createRoutineFromTemplate(body) {
    try {
      const data = await api.post<Json>(BASE, {
        ...body,
        tasks: body.tasks.map((task) => taskWriteBody(task)),
      });

      return {
        item: RoutineModel.toSummary(data.item as Json),
        roomsCreated: ((data.roomsCreated as unknown[]) ?? []).map(String),
        taskCount: Number(data.taskCount ?? 0),
      };
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - createRoutineFromTemplate" },
        { ...body },
      );
    }
  },
  async createRoutineRoom(body) {
    try {
      const data = await api.post<{ item: Json }>(`${BASE}/rooms`, { ...body });

      return RoutineRoomModel.toRoom(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - createRoutineRoom" },
        { ...body },
      );
    }
  },
  async createRoutineTask({ routineId, ...body }) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/${routineId}/tasks`,
        taskWriteBody(body),
      );

      return RoutineTaskModel.toTask(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - createRoutineTask", routineId },
        body,
      );
    }
  },
  async createSwapRequest(body) {
    try {
      const data = await api.post<{ item: Json }>(`${BASE}/swap-requests`, {
        ...body,
      });

      return RoutineSwapModel.toRequest(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - createSwapRequest" },
        { ...body },
      );
    }
  },
  async deleteGoalEntry(id) {
    try {
      const data = await api.delete<Json>(`${BASE}/goal-entries/${id}`);
      const day = RoutineGoalModel.toDay(data.day);

      if (!day) {
        throw new Error("Malformed goal entry answer");
      }

      return { day, undoneMark: data.undoneMark === true };
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - deleteGoalEntry",
        id,
      });
    }
  },
  async deleteLastGoalEntry({ dueDate, taskId }) {
    try {
      const data = await api.delete<Json>(
        `${BASE}/tasks/${taskId}/goal-days/${dueDate}/entries/last`,
      );
      const day = RoutineGoalModel.toDay(data.day);

      if (!day) {
        throw new Error("Malformed goal entry answer");
      }

      return {
        day,
        removedEntryId: String(data.removedEntryId ?? ""),
        undoneMark: data.undoneMark === true,
      };
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - deleteLastGoalEntry",
        dueDate,
        taskId,
      });
    }
  },
  async deleteMark({ dueDate, taskId }) {
    try {
      await api.delete(`${BASE}/tasks/${taskId}/marks/${dueDate}`);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - deleteMark",
        dueDate,
        taskId,
      });
    }
  },
  async deleteOccurrenceComment(id) {
    try {
      await api.delete(`${BASE}/comments/${id}`);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - deleteOccurrenceComment",
        id,
      });
    }
  },
  async deleteRoutine(id) {
    try {
      await api.delete(`${BASE}/${id}`);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - deleteRoutine",
        id,
      });
    }
  },
  async deleteRoutineRoom(id) {
    try {
      await api.delete(`${BASE}/rooms/${id}`);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - deleteRoutineRoom",
        id,
      });
    }
  },
  async deleteRoutineTask(id) {
    try {
      await api.delete(`${BASE}/tasks/${id}`);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - deleteRoutineTask",
        id,
      });
    }
  },
  async deleteRoutineTemplate(id) {
    try {
      await api.delete(`${BASE}/templates/${id}`);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - deleteRoutineTemplate",
        id,
      });
    }
  },
  async getBalance({ familyId, week }) {
    try {
      return RoutineBalanceModel.toBalance(
        await api.get<Json>(`${BASE}/balance${query({ familyId, week })}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getBalance",
        familyId,
        week,
      });
    }
  },
  async getDay({ date, ownerId }) {
    try {
      return RoutineOccurrenceModel.toDay(
        await api.get<Json>(`${BASE}/day${query({ date, ownerId })}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getDay",
        date,
        ownerId,
      });
    }
  },
  async getExpenseCandidates({ cursor, from, q, routineId, to }) {
    try {
      return RoutineExpenseModel.toCandidatesPage(
        await api.get<Json>(
          `${BASE}/${routineId}/expense-candidates${query({ cursor, from, q, to })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getExpenseCandidates",
        routineId,
      });
    }
  },
  async getExpenses({ cursor, month, routineId }) {
    try {
      return RoutineExpenseModel.toPage(
        await api.get<Json>(
          `${BASE}/${routineId}/expenses${query({ cursor, month })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getExpenses",
        month,
        routineId,
      });
    }
  },
  async getGoalDay({ dueDate, taskId }) {
    try {
      const view = RoutineGoalModel.toDayView(
        await api.get<Json>(`${BASE}/tasks/${taskId}/goal-days/${dueDate}`),
      );

      if (!view) {
        throw new Error("Malformed goal day answer");
      }

      return view;
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getGoalDay",
        dueDate,
        taskId,
      });
    }
  },
  async getOccurrenceComments({ dueDate, taskId }) {
    try {
      const data = await api.get<Json>(
        `${BASE}/tasks/${taskId}/occurrences/${dueDate}/comments`,
      );

      return RoutineCommentModel.toThread(data);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getOccurrenceComments",
        dueDate,
        taskId,
      });
    }
  },
  async getPoints(familyId) {
    try {
      return RoutinePointsModel.toOverview(
        await api.get<Json>(`${BASE}/points${query({ familyId })}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getPoints",
        familyId,
      });
    }
  },
  async getPointsLedger({ cursor, familyId, month }) {
    try {
      return RoutinePointsModel.toLedger(
        await api.get<Json>(
          `${BASE}/points/ledger${query({ cursor, familyId, month })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getPointsLedger",
        familyId,
        month,
      });
    }
  },
  async getRoutine(id) {
    try {
      return RoutineModel.toDetail(await api.get<Json>(`${BASE}/${id}`));
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutine",
        id,
      });
    }
  },
  async getRoutineHome({ ownerIds }) {
    try {
      return RoutineHomeModel.toHome(
        await api.get<Json>(
          `${BASE}/home${query({
            ownerIds: ownerIds.length > 0 ? ownerIds.join(",") : undefined,
          })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineHome",
        ownerIds,
      });
    }
  },
  async getRoutineMaintenance({ ownerId, roomId }) {
    try {
      return RoutineMaintenanceModel.toMaintenance(
        await api.get<Json>(`${BASE}/maintenance${query({ ownerId, roomId })}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineMaintenance",
        ownerId,
        roomId,
      });
    }
  },
  async getRoutineNotices(routineId) {
    try {
      return RoutineNoticesModel.toNotices(
        await api.get<Json>(`${BASE}/${routineId}/notices`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineNotices",
        routineId,
      });
    }
  },
  async getRoutineNoticesToday() {
    try {
      return RoutineNoticesModel.toToday(
        await api.get<Json>(`${BASE}/notices/today`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineNoticesToday",
      });
    }
  },
  async getRoutineOverdue({ ownerId }) {
    try {
      return RoutineOverdueModel.toOverdue(
        await api.get<Json>(`${BASE}/overdue${query({ ownerId })}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineOverdue",
        ownerId,
      });
    }
  },
  async getRoutinePersonReport({ filter, ownerId, period, start, userKey }) {
    try {
      return RoutineReportModel.toPersonReport(
        await api.get<Json>(
          `${BASE}/report/person/${encodeURIComponent(userKey)}${query({
            filter,
            ownerId,
            period,
            start,
          })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutinePersonReport",
        ownerId,
      });
    }
  },
  async getRoutineReport({ ownerId, period, start }) {
    try {
      return RoutineReportModel.toReport(
        await api.get<Json>(
          `${BASE}/report${query({ ownerId, period, start })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineReport",
        ownerId,
      });
    }
  },
  async getRoutineRooms({ locale, ownerId, ownerType }) {
    try {
      return RoutineRoomModel.toList(
        await api.get<Json>(
          `${BASE}/rooms${query({ locale, ownerId, ownerType })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineRooms",
        ownerId,
      });
    }
  },
  async getRoutines({ archived, cursor, ownerId }) {
    try {
      return RoutineModel.toPage(
        await api.get<Json>(
          `${BASE}${query({
            archived: archived === undefined ? undefined : String(archived),
            cursor,
            ownerId,
          })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutines",
        ownerId,
      });
    }
  },
  async getRoutineTaskHistory({ month, period, taskId }) {
    try {
      return RoutineHistoryModel.toHistory(
        await api.get<Json>(
          `${BASE}/tasks/${taskId}/history${query({ month, period })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineTaskHistory",
        taskId,
      });
    }
  },
  async getRoutineTemplate(id) {
    try {
      return RoutineTemplateModel.toDetail(
        await api.get<Json>(`${BASE}/templates/${id}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineTemplate",
        id,
      });
    }
  },
  async getRoutineTemplates({ locale }) {
    try {
      return RoutineTemplateModel.toTemplates(
        await api.get<Json>(`${BASE}/templates${query({ locale })}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineTemplates",
      });
    }
  },
  async getRoutineWeek({ ownerId, week }) {
    try {
      return RoutineWeekModel.toWeek(
        await api.get<Json>(`${BASE}/week${query({ ownerId, week })}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getRoutineWeek",
        ownerId,
        week,
      });
    }
  },
  async getSwapOptions({ familyId, userId }) {
    try {
      return RoutineSwapModel.toOccurrences(
        await api.get<Json>(
          `${BASE}/swap-options${query({ familyId, userId })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getSwapOptions",
        familyId,
      });
    }
  },
  async getSwapRequests({ familyId }) {
    try {
      return RoutineSwapModel.toRequests(
        await api.get<Json>(`${BASE}/swap-requests${query({ familyId })}`),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getSwapRequests",
        familyId,
      });
    }
  },
  async getTaskTurns({ from, taskId, to }) {
    try {
      return RoutineSwapModel.toTurns(
        await api.get<Json>(
          `${BASE}/tasks/${taskId}/turns${query({ from, to })}`,
        ),
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - getTaskTurns",
        taskId,
      });
    }
  },
  async linkExpenses({ items, routineId, taskId }) {
    try {
      const data = await api.post<Json>(`${BASE}/${routineId}/expense-links`, {
        items,
        ...(taskId === undefined ? {} : { taskId }),
      });

      return {
        linked: Number(data.linked ?? 0),
        moved: Number(data.moved ?? 0),
      };
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - linkExpenses", routineId },
        { items, taskId },
      );
    }
  },
  async markOccurrenceCommentsRead({ dueDate, lastReadAt, taskId }) {
    try {
      await api.put(
        `${BASE}/tasks/${taskId}/occurrences/${dueDate}/comments/read`,
        {
          lastReadAt,
        },
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - markOccurrenceCommentsRead",
        dueDate,
        taskId,
      });
    }
  },
  async refuseRedemption({ id, reason }) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/redemptions/${id}/refuse`,
        reason === undefined ? {} : { reason },
      );

      return RoutinePointsModel.toRedemption(data.item);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - refuseRedemption",
        id,
      });
    }
  },
  async refuseSwapRequest(id) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/swap-requests/${id}/refuse`,
      );

      return RoutineSwapModel.toRequest(data.item);
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - refuseSwapRequest",
        id,
      });
    }
  },
  async reorderRoutineRooms(body) {
    try {
      const data = await api.put<{ items: Json[] }>(`${BASE}/rooms/order`, {
        ...body,
      });

      return (data.items ?? []).map((item) => RoutineRoomModel.toRoom(item));
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - reorderRoutineRooms" },
        { ...body },
      );
    }
  },
  async requestRedemption({ note, rewardId }) {
    try {
      const data = await api.post<{ available?: unknown; item: Json }>(
        `${BASE}/rewards/${rewardId}/redemptions`,
        note === undefined ? {} : { note },
      );

      return {
        available: Number(data.available ?? 0),
        item: RoutinePointsModel.toRedemption(data.item),
      };
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - requestRedemption",
        rewardId,
      });
    }
  },
  async saveRoutineAsTemplate({ input, routineId }) {
    try {
      const data = await api.post<{ template: Json }>(
        `${BASE}/${routineId}/save-as-template`,
        { ...input },
      );

      return RoutineTemplateModel.toItem(data.template);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - saveRoutineAsTemplate", routineId },
        { ...input },
      );
    }
  },
  async setMark({ dueDate, input, taskId }) {
    try {
      return toMarkResult(
        await api.put<MarkAnswer>(
          `${BASE}/tasks/${taskId}/marks/${dueDate}`,
          markWriteBody(input),
        ),
      );
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - setMark", dueDate, taskId },
        { ...input },
      );
    }
  },
  async setOccurrenceOwner({ dueDate, taskId, ...body }) {
    try {
      const data = await api.put<{ override: Json | null }>(
        `${BASE}/tasks/${taskId}/occurrences/${dueDate}/owner`,
        body,
      );

      return RoutineSwapModel.toOverride(data.override);
    } catch (error) {
      return handleRoutineApiError(
        error,
        {
          datasource: "RoutineDatasource - setOccurrenceOwner",
          dueDate,
          taskId,
        },
        body,
      );
    }
  },
  async setPointsEnabled(body) {
    try {
      return RoutinePointsModel.toOverview(
        await api.put<Json>(`${BASE}/points/settings`, body),
      );
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - setPointsEnabled" },
        { ...body },
      );
    }
  },
  async setPointsGoal(body) {
    try {
      const data = await api.put<{ goal: Json }>(`${BASE}/points/goal`, body);
      const goal = RoutinePointsModel.toGoal(data.goal);

      if (!goal) {
        throw new Error("Routine points goal answered without a goal");
      }

      return goal;
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - setPointsGoal" },
        { ...body },
      );
    }
  },
  async setRoutineNoticesMute({ muted, routineId }) {
    try {
      return RoutineNoticesModel.toNotices(
        await api.put<Json>(`${BASE}/${routineId}/notices`, { muted }),
      );
    } catch (error) {
      return handleRoutineApiError(
        error,
        {
          datasource: "RoutineDatasource - setRoutineNoticesMute",
          routineId,
        },
        { muted },
      );
    }
  },
  async skipTaskMarksBatch({ dueDates, skipReason, skipReasonKey, taskId }) {
    try {
      const data = await api.post<{ items: Json[] }>(
        `${BASE}/tasks/${taskId}/marks/skip-batch`,
        {
          dueDates,
          reason: skipReason ?? null,
          reasonKey: skipReasonKey ?? null,
        },
      );

      return (data.items ?? []).map((item) =>
        RoutineOccurrenceModel.toOccurrence(item),
      );
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - skipTaskMarksBatch", taskId },
        { dueDates, reason: skipReason },
      );
    }
  },
  async unlinkExpense({ routineId, rowId, scope }) {
    try {
      await api.delete(
        `${BASE}/${routineId}/expense-links/${rowId}${query({ scope })}`,
      );
    } catch (error) {
      return handleRoutineApiError(error, {
        datasource: "RoutineDatasource - unlinkExpense",
        routineId,
        rowId,
      });
    }
  },
  async updateOccurrenceComment({ body, id }) {
    try {
      const data = await api.patch<{ item: Json }>(`${BASE}/comments/${id}`, {
        body,
      });

      return RoutineCommentModel.toItem(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - updateOccurrenceComment", id },
        { body },
      );
    }
  },
  async updateReward({ id, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(
        `${BASE}/rewards/${id}`,
        body,
      );

      return RoutinePointsModel.toReward(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - updateReward", id },
        { ...body },
      );
    }
  },
  async updateRoutine({ id, ...body }) {
    try {
      const data = await api.patch<{
        item: Json;
        roomsCleared?: unknown;
        stockLinksCleared?: unknown;
      }>(`${BASE}/${id}`, body);

      return {
        ...RoutineModel.toSummary(data.item),
        roomsCleared: Number(data.roomsCleared ?? 0),
        // Spec 186 FR 24: sent with `roomsCleared`, only when the owner is in the body.
        stockLinksCleared: RoutineStockModel.toCleared(data.stockLinksCleared),
      };
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - updateRoutine", id },
        body,
      );
    }
  },
  async updateRoutineRoom({ id, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(`${BASE}/rooms/${id}`, body);

      return RoutineRoomModel.toRoom(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - updateRoutineRoom", id },
        body,
      );
    }
  },
  async updateRoutineTask({ id, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(
        `${BASE}/tasks/${id}`,
        taskWriteBody(body),
      );

      return RoutineTaskModel.toTask(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - updateRoutineTask", id },
        body,
      );
    }
  },
  async updateRoutineTemplate({ id, ...body }) {
    try {
      const data = await api.patch<{ template: Json }>(
        `${BASE}/templates/${id}`,
        body,
      );

      return RoutineTemplateModel.toItem(data.template);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - updateRoutineTemplate", id },
        body,
      );
    }
  },
};
