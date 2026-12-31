import {
  RoutineTurnAlert,
  RoutineWeek,
  RoutineWeekGoal,
  RoutineWeekItem,
  RoutineWeekPerson,
  RoutineWeekPersonKind,
} from "@domain/entities/routine/RoutineEntities";

import RoutineOccurrenceModel from "./RoutineOccurrenceModel";
import RoutineRoomModel from "./RoutineRoomModel";

type Json = Record<string, unknown>;

const KINDS: RoutineWeekPersonKind[] = ["FORMER_MEMBER", "MEMBER", "VIEWER"];

// Spec 178 section 7: the week read. The items are the day-read occurrences plus `rowUserId`; an unknown person kind
// falls back to MEMBER and a missing list to an empty one.
class RoutineWeekModel {
  // Spec 179 FR 17-21: also read by the overdue model.
  static toAlert(data: Json): RoutineTurnAlert {
    return {
      count: Number(data.count ?? 0),
      dueDates: ((data.dueDates as unknown[]) ?? []).map(String),
      routineId: String(data.routineId),
      taskId: String(data.taskId),
      taskName: String(data.taskName ?? ""),
      userId: String(data.userId),
    };
  }

  static toGoal(data: Json): RoutineWeekGoal {
    const task = (data.task ?? {}) as Json;

    return {
      done: Number(data.done ?? 0),
      // Spec 179 FR 16a: an older API sends none.
      missed: typeof data.missed === "number" ? data.missed : null,
      routineId: String(data.routineId),
      rowUserId: typeof data.rowUserId === "string" ? data.rowUserId : null,
      target: Number(data.target ?? 1),
      task: { frequencyKind: "TIMES_PER_WEEK", name: String(task.name ?? "") },
      taskId: String(data.taskId),
    };
  }

  static toItem(data: Json): RoutineWeekItem {
    return {
      ...RoutineOccurrenceModel.toOccurrence(data),
      rowUserId: typeof data.rowUserId === "string" ? data.rowUserId : null,
    };
  }

  static toPerson(data: Json): RoutineWeekPerson {
    const kind = data.kind as RoutineWeekPersonKind;

    return {
      kind: KINDS.includes(kind) ? kind : "MEMBER",
      name: String(data.name ?? ""),
      userId: String(data.userId),
    };
  }

  static toWeek(data: Json): RoutineWeek {
    const routines = (data.routines ?? {}) as Record<string, Json>;

    return {
      alerts: ((data.alerts as Json[]) ?? []).map((alert) =>
        RoutineWeekModel.toAlert(alert),
      ),
      days: ((data.days as unknown[]) ?? []).map(String),
      items: ((data.items as Json[]) ?? []).map((item) =>
        RoutineWeekModel.toItem(item),
      ),
      people: ((data.people as Json[]) ?? []).map((person) =>
        RoutineWeekModel.toPerson(person),
      ),
      rooms: RoutineRoomModel.toRefs(data.rooms),
      routines: Object.fromEntries(
        Object.entries(routines).map(([id, value]) => [
          id,
          RoutineOccurrenceModel.toRef(value),
        ]),
      ),
      showUnassigned: data.showUnassigned === true,
      timeZone: typeof data.timeZone === "string" ? data.timeZone : undefined,
      today: String(data.today),
      week: String(data.week),
      weekGoals: ((data.weekGoals as Json[]) ?? []).map((goal) =>
        RoutineWeekModel.toGoal(goal),
      ),
    };
  }
}

export default RoutineWeekModel;
