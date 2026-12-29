import RoutineBalanceModel from "@data/models/routine/RoutineBalanceModel";
import RoutineModel from "@data/models/routine/RoutineModel";
import RoutineOccurrenceModel from "@data/models/routine/RoutineOccurrenceModel";
import RoutineTaskModel from "@data/models/routine/RoutineTaskModel";
import { RoutineDatasource } from "@data/repositories/repos/routine/routineDatasource";
import { api } from "@infrastructure/api";

import handleRoutineApiError from "./routineApiError";

type Json = Record<string, unknown>;

const BASE = "/v1/routines";

function query(values: Record<string, string | undefined>): string {
  const pairs = Object.entries(values)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`);

  return pairs.length > 0 ? `?${pairs.join("&")}` : "";
}

// Spec 173 section 7. The `tasks/:taskId` routes are separate paths, so `tasks` is never read as a routine id.
export const routineApi: RoutineDatasource = {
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
  async createRoutineTask({ routineId, ...body }) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/${routineId}/tasks`,
        body,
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
  async setMark({ dueDate, input, taskId }) {
    try {
      const data = await api.put<{ item: Json }>(
        `${BASE}/tasks/${taskId}/marks/${dueDate}`,
        { ...input },
      );

      return RoutineOccurrenceModel.toOccurrence(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - setMark", dueDate, taskId },
        { ...input },
      );
    }
  },
  async updateRoutine({ id, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(`${BASE}/${id}`, body);

      return RoutineModel.toSummary(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - updateRoutine", id },
        body,
      );
    }
  },
  async updateRoutineTask({ id, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(`${BASE}/tasks/${id}`, body);

      return RoutineTaskModel.toTask(data.item);
    } catch (error) {
      return handleRoutineApiError(
        error,
        { datasource: "RoutineDatasource - updateRoutineTask", id },
        body,
      );
    }
  },
};
