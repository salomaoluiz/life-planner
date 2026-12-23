import {
  RoutineBalance,
  RoutineBalanceMember,
  RoutineBalancePhase,
  RoutineBalanceStatus,
  RoutineBalanceTask,
  RoutineBalanceUnassigned,
  RoutineSuggestion,
} from "@domain/entities/routine/RoutineEntities";

type Json = Record<string, unknown>;

const PHASES: RoutineBalancePhase[] = ["CURRENT", "FUTURE", "PAST"];

// Spec 176 section 7: `GET /routines/balance`. Defensive: numbers are coerced, an unknown phase is CURRENT, missing
// lists are empty and a null `balance` (a past week) stays null.
class RoutineBalanceModel {
  static toBalance(data: Json): RoutineBalance {
    const week = (data.week ?? {}) as Json;
    const phase = week.phase as RoutineBalancePhase;

    return {
      balance: RoutineBalanceModel.toStatus(data.balance),
      familyId: String(data.familyId ?? ""),
      members: list(data.members).map(RoutineBalanceModel.toMember),
      readOnly: data.readOnly === true,
      suggestions: list(data.suggestions).map(RoutineBalanceModel.toSuggestion),
      unassigned: RoutineBalanceModel.toUnassigned(data.unassigned),
      week: {
        from: String(week.from ?? ""),
        phase: PHASES.includes(phase) ? phase : "CURRENT",
        to: String(week.to ?? ""),
      },
    };
  }

  static toMember(data: Json): RoutineBalanceMember {
    return {
      done: num(data.done),
      name: typeof data.name === "string" ? data.name : "",
      planned: num(data.planned),
      taskCount: num(data.taskCount),
      tasks: list(data.tasks).map(RoutineBalanceModel.toTask),
      userId: String(data.userId ?? ""),
    };
  }

  static toStatus(data: unknown): null | RoutineBalanceStatus {
    if (data === null || typeof data !== "object") {
      return null;
    }

    const value = data as Json;

    return {
      balanced: value.balanced === true,
      mean: num(value.mean),
      spread: num(value.spread),
      tolerance: num(value.tolerance),
    };
  }

  static toSuggestion(data: Json): RoutineSuggestion {
    return {
      fromUserId: String(data.fromUserId ?? ""),
      occurrences: num(data.occurrences),
      points: num(data.points),
      routineName: String(data.routineName ?? ""),
      spreadAfter: num(data.spreadAfter),
      spreadBefore: num(data.spreadBefore),
      taskId: String(data.taskId ?? ""),
      taskName: String(data.taskName ?? ""),
      toUserId: String(data.toUserId ?? ""),
      weight: num(data.weight),
    };
  }

  static toTask(data: Json): RoutineBalanceTask {
    return {
      name: String(data.name ?? ""),
      occurrences: num(data.occurrences),
      points: num(data.points),
      routineId: String(data.routineId ?? ""),
      routineName: String(data.routineName ?? ""),
      taskId: String(data.taskId ?? ""),
      via: data.via === "ROTATION" ? "ROTATION" : "ASSIGNEE",
      weight: num(data.weight),
    };
  }

  static toUnassigned(data: unknown): RoutineBalanceUnassigned {
    const value = (data ?? {}) as Json;

    return {
      planned: num(value.planned),
      tasks: list(value.tasks).map((task) => ({
        assigneeIds: (Array.isArray(task.assigneeIds)
          ? task.assigneeIds
          : []
        ).map(String),
        name: String(task.name ?? ""),
        occurrences: num(task.occurrences),
        points: num(task.points),
        routineName: String(task.routineName ?? ""),
        taskId: String(task.taskId ?? ""),
        weight: num(task.weight),
      })),
    };
  }
}

function list(data: unknown): Json[] {
  return Array.isArray(data) ? (data as Json[]) : [];
}

function num(data: unknown): number {
  const value = Number(data ?? 0);

  return Number.isFinite(value) ? value : 0;
}

export default RoutineBalanceModel;
