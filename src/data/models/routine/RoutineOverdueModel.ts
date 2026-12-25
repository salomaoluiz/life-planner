import {
  RoutineOverdue,
  RoutineOverdueItem,
  RoutineOverduePerson,
} from "@domain/entities/routine/RoutineEntities";

import RoutineOccurrenceModel from "./RoutineOccurrenceModel";
import RoutineRoomModel from "./RoutineRoomModel";
import RoutineWeekModel from "./RoutineWeekModel";

type Json = Record<string, unknown>;

// Spec 179 section 7: the overdue read. Items become occurrences the shared menu and mutations understand
// (`canRequest` false, no request, no rotation hints, no week); an unknown state falls back to OVERDUE.
class RoutineOverdueModel {
  static toItem(data: Json): RoutineOverdueItem {
    const task = (data.task ?? {}) as Json;
    const occurrence = RoutineOccurrenceModel.toOccurrence({
      ...data,
      canRequest: false,
      request: null,
      state: data.state === "MISSED" ? "MISSED" : "OVERDUE",
      task: { ...task, rotationNext: null, rotationUnit: null },
      week: null,
    });

    return {
      ...occurrence,
      missedBy:
        data.missedBy === "DAYS_LIMIT" || data.missedBy === "NEXT_OCCURRENCE"
          ? data.missedBy
          : null,
    };
  }

  static toOverdue(data: Json): RoutineOverdue {
    const routines = (data.routines ?? {}) as Record<string, Json>;
    const counts = (data.counts ?? {}) as Json;
    const byUser = (counts.byUser ?? {}) as Record<string, unknown>;

    function list(value: unknown): RoutineOverdueItem[] {
      return ((value as Json[]) ?? []).map((item) =>
        RoutineOverdueModel.toItem(item),
      );
    }

    return {
      alerts: ((data.alerts as Json[]) ?? []).map((alert) =>
        RoutineWeekModel.toAlert(alert),
      ),
      counts: {
        byUser: Object.fromEntries(
          Object.entries(byUser).map(([id, value]) => [id, Number(value)]),
        ),
        mine: Number(counts.mine ?? 0),
        missed: Number(counts.missed ?? 0),
        total: Number(counts.total ?? 0),
        unassigned: Number(counts.unassigned ?? 0),
      },
      markWindowStart: String(data.markWindowStart ?? ""),
      missed: list(data.missed),
      overdue: list(data.overdue),
      people: ((data.people as Json[]) ?? []).map((person) =>
        RoutineOverdueModel.toPerson(person),
      ),
      rooms: RoutineRoomModel.toRefs(data.rooms),
      routines: Object.fromEntries(
        Object.entries(routines).map(([id, value]) => [
          id,
          RoutineOccurrenceModel.toRef(value),
        ]),
      ),
      timeZone: typeof data.timeZone === "string" ? data.timeZone : undefined,
      today: String(data.today),
    };
  }

  static toPerson(data: Json): RoutineOverduePerson {
    return {
      kind: data.kind === "VIEWER" ? "VIEWER" : "MEMBER",
      name: String(data.name ?? ""),
      userId: String(data.userId),
    };
  }
}

export default RoutineOverdueModel;
