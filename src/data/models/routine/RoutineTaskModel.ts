import {
  ArchivedRoutineTask,
  RoutineDayPeriod,
  RoutineTask,
  TaskFrequency,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import { normalizeWeekdays } from "@domain/services/routine/routineWeekdays";

type Json = Record<string, unknown>;

const UNITS = ["DAY", "MONTH", "WEEK", "YEAR"];
const PERIODS = ["AFTERNOON", "EVENING", "MORNING"];

// Spec 173 section 7: the API shape is the model; the frequency and the time unions are validated defensively.
class RoutineTaskModel {
  static toArchived(data: Json): ArchivedRoutineTask {
    return {
      archivedAt: String(data.archivedAt ?? ""),
      id: String(data.id),
      name: String(data.name ?? ""),
    };
  }

  static toFrequency(data: unknown): TaskFrequency {
    const value = (data ?? {}) as Json;

    if (value.kind === "TIMES_PER_WEEK") {
      return {
        kind: "TIMES_PER_WEEK",
        timesPerWeek: Number(value.timesPerWeek ?? 1),
      };
    }

    if (value.kind !== "INTERVAL") {
      return { kind: "ONCE" };
    }

    const unit = UNITS.includes(String(value.unit))
      ? (String(value.unit) as "DAY" | "MONTH" | "WEEK" | "YEAR")
      : "DAY";
    const interval = Number(value.interval ?? 1);

    if (unit === "WEEK") {
      return {
        interval,
        kind: "INTERVAL",
        unit,
        weekdays: normalizeWeekdays(
          Array.isArray(value.weekdays) ? value.weekdays.map(Number) : [],
        ),
      };
    }

    return { interval, kind: "INTERVAL", unit };
  }

  static toTask(data: Json): RoutineTask {
    return {
      archivedAt: typeof data.archivedAt === "string" ? data.archivedAt : null,
      assigneeIds: ((data.assigneeIds as string[]) ?? []).map(String),
      endDate: typeof data.endDate === "string" ? data.endDate : null,
      frequency: RoutineTaskModel.toFrequency(data.frequency),
      id: String(data.id),
      markCount: Number(data.markCount ?? 0),
      name: String(data.name ?? ""),
      notes: typeof data.notes === "string" ? data.notes : null,
      routineId: String(data.routineId),
      startDate: String(data.startDate ?? ""),
      time: RoutineTaskModel.toTime(data.time),
    };
  }

  static toTime(data: unknown): TaskTime {
    const value = (data ?? {}) as Json;

    if (value.kind === "EXACT") {
      return { kind: "EXACT", time: String(value.time ?? "") };
    }

    if (value.kind === "PERIOD" && PERIODS.includes(String(value.period))) {
      return {
        kind: "PERIOD",
        period: String(value.period) as RoutineDayPeriod,
      };
    }

    return { kind: "ANY" };
  }
}

export default RoutineTaskModel;
