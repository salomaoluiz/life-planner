import {
  ArchivedRoutineTask,
  RoutineAssignmentMode,
  RoutineDayPeriod,
  RoutineMaintenanceChoice,
  RoutineRotation,
  RoutineRotationUnit,
  RoutineScheduleMode,
  RoutineTask,
  RoutineTaskHistorySummary,
  TaskFrequency,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import { normalizeWeekdays } from "@domain/services/routine/routineWeekdays";
import {
  isValidWeight,
  ROUTINE_WEIGHT,
} from "@domain/services/routine/routineWeight";

import RoutineExpensePlanModel from "./RoutineExpensePlanModel";
import RoutineGoalModel from "./RoutineGoalModel";
import RoutineStockModel from "./RoutineStockModel";

type Json = Record<string, unknown>;

const UNITS = ["DAY", "MONTH", "WEEK", "YEAR"];
const PERIODS = ["AFTERNOON", "EVENING", "MORNING"];
const ROTATION_UNITS = ["MONTH", "OCCURRENCE", "WEEK"];

// Spec 173 section 7: the API shape is the model; the frequency and the time unions are validated defensively.
class RoutineTaskModel {
  static toArchived(data: Json): ArchivedRoutineTask {
    return {
      archivedAt: String(data.archivedAt ?? ""),
      history: RoutineTaskModel.toArchivedHistory(data.history),
      id: String(data.id),
      name: String(data.name ?? ""),
    };
  }

  // Spec 182 FR 25: frozen at the archive date; absent (an older API) or malformed = no numbers.
  static toArchivedHistory(data: unknown): ArchivedRoutineTask["history"] {
    const value = (data ?? null) as Json | null;

    if (value === null || !Number.isFinite(Number(value.streak))) {
      return null;
    }

    return {
      rate30: typeof value.rate30 === "number" ? value.rate30 : null,
      streak: Number(value.streak),
    };
  }

  // Spec 175: the mode of a task; an unknown value (or a rotation that cannot be read) is ASSIGNEES.
  static toAssignmentMode(
    data: unknown,
    rotation: null | RoutineRotation,
  ): RoutineAssignmentMode {
    return data === "ROTATION" && rotation !== null ? "ROTATION" : "ASSIGNEES";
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

  // Spec 175 FR 5: validated defensively; anything malformed is no rotation.
  // Spec 182 FR 25: the chips of the routine detail; null for a ONCE task or an older API.
  static toHistory(data: unknown): null | RoutineTaskHistorySummary {
    const value = (data ?? null) as Json | null;

    if (value === null || !Number.isFinite(Number(value.streak))) {
      return null;
    }

    return {
      rate30: typeof value.rate30 === "number" ? value.rate30 : null,
      streak: Number(value.streak),
      streakCapped: value.streakCapped === true,
    };
  }

  // Spec 185 FR 18: an older API sends none, so the task is automatic and not maintenance.
  static toMaintenance(data: unknown): RoutineMaintenanceChoice {
    const value = (data ?? null) as Json | null;

    if (value === null || typeof value.value !== "boolean") {
      return { automatic: true, value: false };
    }

    return { automatic: value.automatic !== false, value: value.value };
  }

  static toRotation(data: unknown): null | RoutineRotation {
    const value = (data ?? null) as Json | null;

    if (
      value === null ||
      !ROTATION_UNITS.includes(String(value.unit)) ||
      !Array.isArray(value.memberIds) ||
      typeof value.anchorDate !== "string" ||
      !Number.isInteger(value.anchorPosition)
    ) {
      return null;
    }

    return {
      anchorDate: value.anchorDate,
      anchorPosition: Number(value.anchorPosition),
      memberIds: value.memberIds.map(String),
      unit: String(value.unit) as RoutineRotationUnit,
    };
  }

  // Spec 185 FR 10: an older API (or an unknown value) is the calendar mode.
  static toScheduleMode(data: unknown): RoutineScheduleMode {
    return data === "FROM_LAST_DONE" ? "FROM_LAST_DONE" : "CALENDAR";
  }

  static toTask(data: Json): RoutineTask {
    const rotation = RoutineTaskModel.toRotation(data.rotation);

    return {
      archivedAt: typeof data.archivedAt === "string" ? data.archivedAt : null,
      assigneeIds: ((data.assigneeIds as string[]) ?? []).map(String),
      assignmentMode: RoutineTaskModel.toAssignmentMode(
        data.assignmentMode,
        rotation,
      ),
      // Spec 188: an older API sends none (no plan).
      commentCount: Number(data.commentCount ?? 0),
      endDate: typeof data.endDate === "string" ? data.endDate : null,
      expensePlan: RoutineExpensePlanModel.toPlan(data.expensePlan),
      frequency: RoutineTaskModel.toFrequency(data.frequency),
      // Spec 191: absent without a goal.
      ...(RoutineGoalModel.toTaskGoal(data.goal)
        ? { goal: RoutineGoalModel.toTaskGoal(data.goal) }
        : {}),
      history: RoutineTaskModel.toHistory(data.history),
      id: String(data.id),
      lastDoneBefore:
        typeof data.lastDoneBefore === "string" ? data.lastDoneBefore : null,
      linkedExpenseCount: Number(data.linkedExpenseCount ?? 0),
      maintenance: RoutineTaskModel.toMaintenance(data.maintenance),
      markCount: Number(data.markCount ?? 0),
      name: String(data.name ?? ""),
      nextDueDate:
        typeof data.nextDueDate === "string" ? data.nextDueDate : null,
      notes: typeof data.notes === "string" ? data.notes : null,
      roomId: typeof data.roomId === "string" ? data.roomId : null,
      rotation,
      routineId: String(data.routineId),
      scheduleChangedOn:
        typeof data.scheduleChangedOn === "string"
          ? data.scheduleChangedOn
          : null,
      scheduleMode: RoutineTaskModel.toScheduleMode(data.scheduleMode),
      startDate: String(data.startDate ?? ""),
      // Spec 186: an older API sends none, so the task takes nothing out of the stock.
      stockItems: RoutineStockModel.toLinks(data.stockItems),
      stockMode: RoutineStockModel.toMode(data.stockMode),
      time: RoutineTaskModel.toTime(data.time),
      weight: RoutineTaskModel.toWeight(data.weight),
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

  // Spec 176: an absent or out-of-range weight (an older API) reads as the default 2.
  static toWeight(data: unknown): number {
    return isValidWeight(Number(data)) ? Number(data) : ROUTINE_WEIGHT.DEFAULT;
  }
}

export default RoutineTaskModel;
