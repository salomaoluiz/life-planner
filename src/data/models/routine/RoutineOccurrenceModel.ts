import {
  RoutineDay,
  RoutineFrequencyKind,
  RoutineMarkStatus,
  RoutineOccurrence,
  RoutineOccurrenceState,
  RoutineRef,
  RoutineSkipReason,
  RoutineTaskMark,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import RoutineTaskModel from "./RoutineTaskModel";

type Json = Record<string, unknown>;

const STATES: RoutineOccurrenceState[] = [
  "DONE",
  "OVERDUE",
  "PENDING",
  "SKIPPED",
];
const REASONS: RoutineSkipReason[] = ["NOT_NEEDED", "NO_TIME", "TRAVELING"];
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

    return {
      date: String(data.date),
      items: list(data.items),
      previous: list(data.previous),
      routines: Object.fromEntries(
        Object.entries(routines).map(([id, value]) => [
          id,
          RoutineOccurrenceModel.toRef(value),
        ]),
      ),
      summary: {
        done: Number(summary.done ?? 0),
        due: Number(summary.due ?? 0),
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
      skipReason: typeof data.skipReason === "string" ? data.skipReason : null,
      skipReasonKey: REASONS.includes(key) ? key : null,
      status,
    };
  }

  static toOccurrence(data: Json): RoutineOccurrence {
    const task = (data.task ?? {}) as Json;
    const week = data.week as Json | null | undefined;
    const kind = task.frequencyKind as RoutineFrequencyKind;

    return {
      dueDate: String(data.dueDate),
      mark: data.mark ? RoutineOccurrenceModel.toMark(data.mark as Json) : null,
      routineId: String(data.routineId),
      state: STATES.includes(data.state as RoutineOccurrenceState)
        ? (data.state as RoutineOccurrenceState)
        : "PENDING",
      task: {
        assigneeIds: ((task.assigneeIds as string[]) ?? []).map(String),
        frequencyKind: KINDS.includes(kind) ? kind : "INTERVAL",
        name: String(task.name ?? ""),
        time: RoutineTaskModel.toTime(task.time),
      },
      taskId: String(data.taskId),
      week: week
        ? { done: Number(week.done ?? 0), target: Number(week.target ?? 1) }
        : null,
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
}

export default RoutineOccurrenceModel;
