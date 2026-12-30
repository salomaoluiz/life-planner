import {
  RoutineSwapKind,
  RoutineSwapOccurrence,
  RoutineSwapPerson,
  RoutineSwapRequest,
  RoutineSwapRequests,
  RoutineSwapStatus,
  RoutineTaskTurns,
  RoutineTurnOverride,
  RoutineTurnRow,
} from "@domain/entities/routine/RoutineEntities";

import RoutineTaskModel from "./RoutineTaskModel";

type Json = Record<string, unknown>;

const STATUSES: RoutineSwapStatus[] = [
  "ACCEPTED",
  "CANCELLED",
  "EXPIRED",
  "OPEN",
  "REFUSED",
];

// Spec 177 section 7: the requests, the swap options, the overrides and the turns of a task. The API shape is the model;
// requester and target are nullable end to end (a person who left).
class RoutineSwapModel {
  static toKind(data: unknown): RoutineSwapKind {
    return data === "SWAP" ? "SWAP" : "PASS";
  }

  static toOccurrence(data: unknown): RoutineSwapOccurrence {
    const value = (data ?? {}) as Json;

    return {
      dueDate: String(value.dueDate ?? ""),
      routineId: String(value.routineId ?? ""),
      routineName: String(value.routineName ?? ""),
      taskId: String(value.taskId ?? ""),
      taskName: String(value.taskName ?? ""),
      time: RoutineTaskModel.toTime(value.time),
      weight: RoutineTaskModel.toWeight(value.weight),
    };
  }

  static toOccurrences(data: Json): RoutineSwapOccurrence[] {
    return ((data.items as Json[]) ?? []).map((item) =>
      RoutineSwapModel.toOccurrence(item),
    );
  }

  static toOverride(data: unknown): null | RoutineTurnOverride {
    const value = data as Json | null | undefined;

    if (!value || typeof value.userId !== "string") {
      return null;
    }

    return {
      changedAt: String(value.changedAt ?? ""),
      changedById: text(value.changedById),
      dueDate: String(value.dueDate ?? ""),
      previousUserId: text(value.previousUserId),
      reason: text(value.reason),
      source: value.source === "DIRECT" ? "DIRECT" : "REQUEST",
      taskId: String(value.taskId ?? ""),
      userId: value.userId,
    };
  }

  static toPerson(data: unknown): null | RoutineSwapPerson {
    const value = data as Json | null | undefined;

    return value && typeof value.id === "string"
      ? { id: value.id, name: String(value.name ?? "") }
      : null;
  }

  static toRequest(data: Json): RoutineSwapRequest {
    return {
      createdAt: String(data.createdAt ?? ""),
      expiresAt: String(data.expiresAt ?? ""),
      familyId: String(data.familyId ?? ""),
      id: String(data.id),
      kind: RoutineSwapModel.toKind(data.kind),
      message: text(data.message),
      nobodyLeft: data.nobodyLeft === true,
      occurrence: RoutineSwapModel.toOccurrence(data.occurrence),
      requester: RoutineSwapModel.toPerson(data.requester),
      resolvedAt: text(data.resolvedAt),
      resolvedBy: RoutineSwapModel.toPerson(data.resolvedBy),
      status: RoutineSwapModel.toStatus(data.status),
      swapOccurrence: data.swapOccurrence
        ? RoutineSwapModel.toOccurrence(data.swapOccurrence)
        : null,
      target: RoutineSwapModel.toPerson(data.target),
    };
  }

  static toRequests(data: Json): RoutineSwapRequests {
    function list(value: unknown): RoutineSwapRequest[] {
      return ((value as Json[]) ?? []).map((item) =>
        RoutineSwapModel.toRequest(item),
      );
    }

    return { incoming: list(data.incoming), outgoing: list(data.outgoing) };
  }

  // An unknown status reads as OPEN's opposite: a card is never offered for a request the app cannot read.
  static toStatus(data: unknown): RoutineSwapStatus {
    return STATUSES.includes(data as RoutineSwapStatus)
      ? (data as RoutineSwapStatus)
      : "EXPIRED";
  }

  static toTurnRow(data: Json): RoutineTurnRow {
    return {
      canRequest: data.canRequest === true,
      dueDate: String(data.dueDate ?? ""),
      override: RoutineSwapModel.toOverride(data.override),
      ownerUserId: text(data.ownerUserId),
      request: data.request
        ? RoutineSwapModel.toRequest(data.request as Json)
        : null,
    };
  }

  static toTurns(data: Json): RoutineTaskTurns {
    const task = (data.task ?? {}) as Json;

    return {
      items: ((data.items as Json[]) ?? []).map((item) =>
        RoutineSwapModel.toTurnRow(item),
      ),
      task: {
        familyId: String(task.familyId ?? ""),
        id: String(task.id ?? ""),
        name: String(task.name ?? ""),
        routineId: String(task.routineId ?? ""),
        routineName: String(task.routineName ?? ""),
        time: RoutineTaskModel.toTime(task.time),
        weight: RoutineTaskModel.toWeight(task.weight),
      },
    };
  }
}

function text(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default RoutineSwapModel;
