import { TaskTime } from "@domain/entities/routine/RoutineEntities";
import {
  RoutineHome,
  RoutineHomePending,
  RoutineHomeRoutine,
  RoutineHomeWeekGoal,
} from "@domain/entities/routine/RoutineHomeEntities";

import RoutineExpensePlanModel from "./RoutineExpensePlanModel";
import RoutineGoalModel from "./RoutineGoalModel";
import RoutinePointsModel from "./RoutinePointsModel";
import RoutineRoomModel from "./RoutineRoomModel";
import RoutineStockModel from "./RoutineStockModel";
import RoutineTaskModel from "./RoutineTaskModel";

type Json = Record<string, unknown>;

const KINDS = ["ANY", "EXACT", "PERIOD"];

// Spec 181 section 7: the Home card read. A row with an unknown time kind is dropped; a missing routine ref reads as a
// neutral one (empty name) so the card never crashes on an older or partial payload.
class RoutineHomeModel {
  static toHome(data: Json): RoutineHome {
    const routines = (data.routines ?? {}) as Record<string, Json>;
    const summary = (data.summary ?? {}) as Json;
    const pending = ((data.pending as Json[]) ?? [])
      .map((row) => RoutineHomeModel.toPending(row))
      .filter((row): row is RoutineHomePending => row !== null);
    const weekGoals = ((data.weekGoals as Json[]) ?? []).map((row) =>
      RoutineHomeModel.toWeekGoal(row),
    );

    return {
      hasRoutines: data.hasRoutines === true,
      pending,
      pendingTotal: Number(data.pendingTotal ?? pending.length),
      // Spec 189 FR 24: absent when no readable family has points on.
      ...(RoutinePointsModel.toHomePoints(data.points)
        ? { points: RoutinePointsModel.toHomePoints(data.points) }
        : {}),
      rooms: RoutineRoomModel.toRefs(data.rooms),
      routines: Object.fromEntries(
        Object.entries(routines).map(([id, value]) => [
          id,
          RoutineHomeModel.toRoutine(value),
        ]),
      ),
      summary: {
        done: Number(summary.done ?? 0),
        due: Number(summary.due ?? 0),
        incomingRequests: Number(summary.incomingRequests ?? 0),
        myOverdue: Number(summary.myOverdue ?? 0),
        skipped: Number(summary.skipped ?? 0),
        tomorrowDue: Number(summary.tomorrowDue ?? 0),
      },
      timeZone: typeof data.timeZone === "string" ? data.timeZone : undefined,
      today: String(data.today),
      weekGoals,
      weekGoalsTotal: Number(data.weekGoalsTotal ?? weekGoals.length),
    };
  }

  static toPending(data: Json): null | RoutineHomePending {
    if (!KINDS.includes(String(data.timeKind))) {
      return null;
    }

    return {
      anyMember: data.anyMember === true,
      dueDate: String(data.dueDate),
      expensePlan: RoutineExpensePlanModel.toSummary(data.expensePlan),
      ...(RoutineGoalModel.toOccurrenceGoal(data.goal)
        ? { goal: RoutineGoalModel.toOccurrenceGoal(data.goal) }
        : {}),
      name: String(data.name ?? ""),
      ownerUserId:
        typeof data.ownerUserId === "string" ? data.ownerUserId : null,
      ...(typeof data.points === "number" ? { points: data.points } : {}),
      roomId: typeof data.roomId === "string" ? data.roomId : null,
      routineId: String(data.routineId),
      state: data.state === "OVERDUE" ? "OVERDUE" : "PENDING",
      // Spec 186: only the low or out links travel on the Home; an older API sends none.
      stockItems: RoutineStockModel.toHomeLinks(data.stockItems),
      stockMode: RoutineStockModel.toMode(data.stockMode),
      taskId: String(data.taskId),
      time: RoutineHomeModel.toTime(data),
    };
  }

  static toRoutine(data: Json | undefined): RoutineHomeRoutine {
    const value = data ?? {};

    return {
      color: String(value.color ?? ""),
      icon: String(value.icon ?? ""),
      name: String(value.name ?? ""),
    };
  }

  static toTime(data: Json): TaskTime {
    return RoutineTaskModel.toTime({
      kind: data.timeKind,
      period: data.dayPeriod,
      time: data.timeOfDay,
    });
  }

  static toWeekGoal(data: Json): RoutineHomeWeekGoal {
    return {
      done: Number(data.done ?? 0),
      name: String(data.name ?? ""),
      routineId: String(data.routineId),
      target: Number(data.target ?? 0),
      taskId: String(data.taskId),
    };
  }
}

export default RoutineHomeModel;
