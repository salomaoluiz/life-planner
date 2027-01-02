import {
  ROUTINE_GOAL_UNITS,
  RoutineGoalDay,
  RoutineGoalDayStateValue,
  RoutineGoalDayView,
  RoutineGoalEntry,
  RoutineGoalSeries,
  RoutineGoalUnit,
  RoutineOccurrenceGoal,
  RoutineTaskGoal,
} from "@domain/entities/routine/RoutineGoalEntities";

type Json = Record<string, unknown>;

const STATES: RoutineGoalDayStateValue[] = [
  "DONE",
  "EMPTY",
  "IN_PROGRESS",
  "PARTIAL",
  "SKIPPED",
];

// Spec 191 section 7: the goal of a task, of an occurrence and of a day. Tolerant: an unknown unit reads as `CUSTOM` when
// it carries a label (the person still sees the words) and drops the goal otherwise; a malformed number drops it too.
class RoutineGoalModel {
  static toDay(data: unknown): null | RoutineGoalDay {
    const value = data as Json | null | undefined;
    const unit = RoutineGoalModel.toUnit(value?.unit, value?.unitLabel);

    if (
      !value ||
      unit === null ||
      typeof value.goal !== "number" ||
      typeof value.dueDate !== "string"
    ) {
      return null;
    }

    return {
      canLog: value.canLog === true,
      dueDate: value.dueDate,
      entryCount: Number(value.entryCount ?? 0),
      goal: value.goal,
      ...(typeof value.lastLoggedAt === "string"
        ? { lastLoggedAt: value.lastLoggedAt }
        : {}),
      state: STATES.includes(value.state as RoutineGoalDayStateValue)
        ? (value.state as RoutineGoalDayStateValue)
        : "IN_PROGRESS",
      taskId: String(value.taskId ?? ""),
      total: Number(value.total ?? 0),
      unit: unit.unit,
      ...(unit.label ? { unitLabel: unit.label } : {}),
    };
  }

  static toDayView(data: Json): null | RoutineGoalDayView {
    const day = RoutineGoalModel.toDay(data.day);

    if (!day) {
      return null;
    }

    return {
      allowedDates: Array.isArray(data.allowedDates)
        ? data.allowedDates.map(String)
        : [],
      day,
      entries: RoutineGoalModel.toEntries(data.entries),
    };
  }

  static toEntries(data: unknown): RoutineGoalEntry[] {
    return Array.isArray(data)
      ? data
          .map((entry) => RoutineGoalModel.toEntry(entry))
          .filter((entry): entry is RoutineGoalEntry => entry !== null)
      : [];
  }

  static toEntry(data: unknown): null | RoutineGoalEntry {
    const value = data as Json | null | undefined;

    if (!value || typeof value.amount !== "number") {
      return null;
    }

    return {
      amount: value.amount,
      id: String(value.id ?? ""),
      loggedAt: String(value.loggedAt ?? ""),
    };
  }

  static toOccurrenceGoal(data: unknown): RoutineOccurrenceGoal | undefined {
    const value = data as Json | null | undefined;
    const unit = RoutineGoalModel.toUnit(value?.unit, value?.unitLabel);

    if (!value || unit === null || typeof value.goal !== "number") {
      return undefined;
    }

    return {
      goal: value.goal,
      ...(typeof value.lastLoggedAt === "string"
        ? { lastLoggedAt: value.lastLoggedAt }
        : {}),
      step: typeof value.step === "number" && value.step > 0 ? value.step : 1,
      total: Number(value.total ?? 0),
      unit: unit.unit,
      ...(unit.label ? { unitLabel: unit.label } : {}),
    };
  }

  static toSeries(data: unknown): RoutineGoalSeries | undefined {
    const value = data as Json | null | undefined;

    if (!value || !Array.isArray(value.days)) {
      return undefined;
    }

    return {
      ...(typeof value.average === "number" ? { average: value.average } : {}),
      currentGoal: Number(value.currentGoal ?? 0),
      days: (value.days as Json[])
        .filter((day) => typeof day?.date === "string")
        .map((day) => ({
          date: String(day.date),
          ...(typeof day.goal === "number" ? { goal: day.goal } : {}),
          ...(day.skipped === true ? { skipped: true as const } : {}),
          ...(typeof day.total === "number" ? { total: day.total } : {}),
        })),
    };
  }

  static toTaskGoal(data: unknown): RoutineTaskGoal | undefined {
    const value = data as Json | null | undefined;
    const unit = RoutineGoalModel.toUnit(value?.unit, value?.unitLabel);

    if (!value || unit === null || typeof value.amount !== "number") {
      return undefined;
    }

    return {
      amount: value.amount,
      step: typeof value.step === "number" && value.step > 0 ? value.step : 1,
      unit: unit.unit,
      ...(unit.label ? { unitLabel: unit.label } : {}),
    };
  }

  // The unit and its label (only for `CUSTOM`); null when the unit is unknown and there is no label to show.
  static toUnit(
    unit: unknown,
    label: unknown,
  ): null | { label?: string; unit: RoutineGoalUnit } {
    const text = typeof label === "string" ? label.trim() : "";

    // `CUSTOM` and an unknown unit both read as the name the person typed; without a name there is nothing to show.
    if (unit === "CUSTOM" || !ROUTINE_GOAL_UNITS.includes(unit as never)) {
      return text === "" ? null : { label: text, unit: "CUSTOM" };
    }

    return { unit: unit as RoutineGoalUnit };
  }
}

export default RoutineGoalModel;
