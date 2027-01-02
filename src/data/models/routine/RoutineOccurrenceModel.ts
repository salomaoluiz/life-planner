import {
  RoutineDay,
  RoutineFrequencyKind,
  RoutineMarkStatus,
  RoutineOccurrence,
  RoutineOccurrenceOverride,
  RoutineOccurrenceRequest,
  RoutineOccurrenceState,
  RoutineRef,
  RoutineRotationUnit,
  RoutineSkipReason,
  RoutineTaskMark,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { isValidWeight } from "@domain/services/routine/routineWeight";

import RoutineCommentModel from "./RoutineCommentModel";
import RoutineExpensePlanModel from "./RoutineExpensePlanModel";
import RoutineGoalModel from "./RoutineGoalModel";
import RoutineRoomModel from "./RoutineRoomModel";
import RoutineStockModel from "./RoutineStockModel";
import RoutineSwapModel from "./RoutineSwapModel";
import RoutineTaskModel from "./RoutineTaskModel";

type Json = Record<string, unknown>;

const STATES: RoutineOccurrenceState[] = [
  "DONE",
  "MISSED",
  "OVERDUE",
  "PENDING",
  "SKIPPED",
];
const REASONS: RoutineSkipReason[] = ["NOT_NEEDED", "NO_TIME", "TRAVELING"];
const ROTATION_UNITS: RoutineRotationUnit[] = ["MONTH", "OCCURRENCE", "WEEK"];
const KINDS: RoutineFrequencyKind[] = ["INTERVAL", "ONCE", "TIMES_PER_WEEK"];

// Spec 174 section 7: the day read and the marks. The API shape is the model; an unknown state falls back to pending
// and a user that was deleted (`doneById` null) is allowed.
class RoutineOccurrenceModel {
  static toDay(data: Json): RoutineDay {
    const routines = (data.routines ?? {}) as Record<string, Json>;
    const summary = (data.summary ?? {}) as Json;

    function list(value: unknown): RoutineOccurrence[] {
      return ((value as Json[]) ?? []).map((item) =>
        RoutineOccurrenceModel.toOccurrence(item),
      );
    }

    const previous = list(data.previous);

    return {
      date: String(data.date),
      items: list(data.items),
      previous,
      // Spec 179: an older API sends no total, so the list length is the best answer.
      previousTotal: Number(data.previousTotal ?? previous.length),
      // Spec 185: an older API sends no rooms.
      rooms: RoutineRoomModel.toRefs(data.rooms),
      routines: Object.fromEntries(
        Object.entries(routines).map(([id, value]) => [
          id,
          RoutineOccurrenceModel.toRef(value),
        ]),
      ),
      summary: {
        done: Number(summary.done ?? 0),
        due: Number(summary.due ?? 0),
        // Spec 177: an older API sends none.
        incomingRequests: Number(summary.incomingRequests ?? 0),
        maintenanceOverdue: Number(summary.maintenanceOverdue ?? 0),
        myOverdue: Number(summary.myOverdue ?? 0),
        // Spec 189 FR 22: absent when no family has points on.
        ...(typeof summary.pointsRequestsToAnswer === "number"
          ? { pointsRequestsToAnswer: summary.pointsRequestsToAnswer }
          : {}),
        skipped: Number(summary.skipped ?? 0),
      },
      timeZone: typeof data.timeZone === "string" ? data.timeZone : undefined,
      today: String(data.today),
      upcoming: list(data.upcoming),
      weekGoals: list(data.weekGoals),
    };
  }

  static toMark(data: Json): RoutineTaskMark {
    const status: RoutineMarkStatus =
      data.status === "SKIPPED" ? "SKIPPED" : "DONE";
    const key = data.skipReasonKey as RoutineSkipReason;

    return {
      doneById: typeof data.doneById === "string" ? data.doneById : null,
      doneOn: String(data.doneOn ?? ""),
      id: String(data.id ?? ""),
      markedAt: String(data.markedAt ?? ""),
      markedById: typeof data.markedById === "string" ? data.markedById : null,
      note: typeof data.note === "string" ? data.note : null,
      skipReason: typeof data.skipReason === "string" ? data.skipReason : null,
      skipReasonKey: REASONS.includes(key) ? key : null,
      status,
      turnUserId: typeof data.turnUserId === "string" ? data.turnUserId : null,
      weight: isValidWeight(Number(data.weight)) ? Number(data.weight) : null,
    };
  }

  static toOccurrence(data: Json): RoutineOccurrence {
    const task = (data.task ?? {}) as Json;
    const week = data.week as Json | null | undefined;
    const kind = task.frequencyKind as RoutineFrequencyKind;
    const unit = task.rotationUnit as RoutineRotationUnit;
    const next = (task.rotationNext ?? null) as Json | null;

    const turnUserId =
      typeof data.turnUserId === "string" ? data.turnUserId : null;
    const assigneeIds = ((task.assigneeIds as string[]) ?? []).map(String);

    return {
      // Spec 177 (additive fields): an older API sends no owner, so it falls back to the turn, then the single assignee.
      canRequest: data.canRequest === true,
      // Spec 190: absent when the occurrence has no comments (or an older API).
      ...(RoutineCommentModel.toCounts(data.comments)
        ? { comments: RoutineCommentModel.toCounts(data.comments) }
        : {}),
      dueDate: String(data.dueDate),
      // Spec 188: an older API sends none (no chip).
      expensePlan: RoutineExpensePlanModel.toSummary(data.expensePlan),
      // Spec 191: absent for a task without a goal (or an older API).
      ...(RoutineGoalModel.toOccurrenceGoal(data.goal)
        ? { goal: RoutineGoalModel.toOccurrenceGoal(data.goal) }
        : {}),
      maintenance: data.maintenance === true,
      mark: data.mark ? RoutineOccurrenceModel.toMark(data.mark as Json) : null,
      // Spec 179: an older API sends no missed day, so nothing flips to MISSED.
      missedOn: typeof data.missedOn === "string" ? data.missedOn : null,
      override: RoutineOccurrenceModel.toOverride(data.override),
      ownerUserId:
        typeof data.ownerUserId === "string"
          ? data.ownerUserId
          : (turnUserId ?? (assigneeIds.length === 1 ? assigneeIds[0] : null)),
      // Spec 189: absent unless the family has points on (the table of the task weight, or the stored points).
      ...(typeof data.points === "number" ? { points: data.points } : {}),
      request: RoutineOccurrenceModel.toRequest(data.request),
      roomId: typeof data.roomId === "string" ? data.roomId : null,
      routineId: String(data.routineId),
      state: STATES.includes(data.state as RoutineOccurrenceState)
        ? (data.state as RoutineOccurrenceState)
        : "PENDING",
      // Spec 186: an older API sends none (no links, `AUTO`).
      stockItems: RoutineStockModel.toLinksLite(data.stockItems),
      stockMode: RoutineStockModel.toMode(data.stockMode),
      task: {
        assigneeIds,
        // Spec 175 (additive fields): an older API sends none, so the task is an ASSIGNEES one.
        assignmentMode:
          task.assignmentMode === "ROTATION" ? "ROTATION" : "ASSIGNEES",
        frequencyKind: KINDS.includes(kind) ? kind : "INTERVAL",
        name: String(task.name ?? ""),
        rotationNext:
          next !== null &&
          typeof next.date === "string" &&
          typeof next.userId === "string"
            ? { date: next.date, userId: next.userId }
            : null,
        rotationUnit: ROTATION_UNITS.includes(unit) ? unit : null,
        time: RoutineTaskModel.toTime(task.time),
        weight: RoutineTaskModel.toWeight(task.weight),
      },
      taskId: String(data.taskId),
      turnUserId,
      week: week
        ? { done: Number(week.done ?? 0), target: Number(week.target ?? 1) }
        : null,
    };
  }

  // Spec 177 FR 4: the per-date override of the owner.
  static toOverride(data: unknown): null | RoutineOccurrenceOverride {
    const value = data as Json | null | undefined;

    if (!value || typeof value.userId !== "string") {
      return null;
    }

    return {
      changedById:
        typeof value.changedById === "string" ? value.changedById : null,
      previousUserId:
        typeof value.previousUserId === "string" ? value.previousUserId : null,
      source: value.source === "DIRECT" ? "DIRECT" : "REQUEST",
      userId: value.userId,
    };
  }

  static toRef(data: Json): RoutineRef {
    const owner = (data.owner ?? {}) as Json;

    return {
      color: String(data.color ?? ""),
      icon: String(data.icon ?? ""),
      name: String(data.name ?? ""),
      owner: {
        id: String(owner.id),
        name: String(owner.name ?? ""),
        type: owner.type as OwnerType,
      },
      readOnly: data.readOnly === true,
    };
  }

  // Spec 177 FR 20: the viewer's outgoing request on the occurrence.
  static toRequest(data: unknown): null | RoutineOccurrenceRequest {
    const value = data as Json | null | undefined;

    if (!value || typeof value.id !== "string") {
      return null;
    }

    return {
      expiresAt: String(value.expiresAt ?? ""),
      id: value.id,
      kind: RoutineSwapModel.toKind(value.kind),
      nobodyLeft: value.nobodyLeft === true,
      refusedById:
        typeof value.refusedById === "string" ? value.refusedById : null,
      status: RoutineSwapModel.toStatus(value.status),
      targetUserId:
        typeof value.targetUserId === "string" ? value.targetUserId : null,
    };
  }
}

export default RoutineOccurrenceModel;
