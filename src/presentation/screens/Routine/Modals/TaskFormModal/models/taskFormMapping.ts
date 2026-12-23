import {
  CreateRoutineTaskInput,
  ROUTINE_INTERVAL_LIMITS,
  ROUTINE_MAX_DATE,
  ROUTINE_MAX_TIMES_PER_WEEK,
  ROUTINE_MIN_DATE,
  ROUTINE_TASK_NAME_MAX,
  ROUTINE_TASK_NOTES_MAX,
  RoutineDayPeriod,
  RoutineTask,
  TaskFrequency,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import { emptyToNull } from "@domain/services/routine/routineInput";
import { isoWeekday } from "@domain/services/routine/routineSchedule";
import {
  collapseFrequency,
  normalizeWeekdays,
} from "@domain/services/routine/routineWeekdays";
import { FrequencyChoice } from "@screens/Routine/components/FrequencyKindButtons";

export type EveryUnit = "DAY" | "MONTH" | "YEAR";
export interface TaskFormErrors {
  dates: boolean;
  interval: boolean;
  name: boolean;
  notes: boolean;
  time: boolean;
  times: boolean;
  weekdays: boolean;
  weeks: boolean;
}

export interface TaskFormState {
  assigneeIds: string[];
  // "" = no end date.
  endDate: string;
  everyInterval: number;
  everyUnit: EveryUnit;
  frequency: FrequencyChoice;
  name: string;
  notes: string;
  period: RoutineDayPeriod;
  startDate: string;
  timeChoice: TimeChoice;
  times: number;
  timeText: string;
  weekdays: number[];
  weeks: number;
}

export type TimeChoice = "any" | "exact" | "period";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function defaultTaskForm(today: string): TaskFormState {
  return {
    assigneeIds: [],
    endDate: "",
    everyInterval: 2,
    everyUnit: "DAY",
    frequency: "daily",
    name: "",
    notes: "",
    period: "MORNING",
    startDate: today,
    timeChoice: "any",
    times: 2,
    timeText: "",
    weekdays: [isoWeekday(today)],
    weeks: 1,
  };
}

// "2000" -> "20:00": only digits, the colon after the hour.
export function formatTimeInput(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 4);

  return digits.length > 2
    ? `${digits.slice(0, 2)}:${digits.slice(2)}`
    : digits;
}

// An edit reads the stored task back into the form. `INTERVAL DAY 1` is "Every day" (it is NOT expanded to seven
// weekdays again); the weekday and interval fields keep their defaults for the kinds the task does not use.
export function fromTask(task: RoutineTask, today: string): TaskFormState {
  const base = {
    ...defaultTaskForm(today),
    assigneeIds: task.assigneeIds,
    endDate: task.endDate ?? "",
    name: task.name,
    notes: task.notes ?? "",
    startDate: task.startDate,
    weekdays: [isoWeekday(task.startDate)],
  };
  const withTime = applyTime(base, task.time);
  const { frequency } = task;

  if (frequency.kind === "ONCE") {
    return { ...withTime, frequency: "once" };
  }

  if (frequency.kind === "TIMES_PER_WEEK") {
    return {
      ...withTime,
      frequency: "timesPerWeek",
      times: frequency.timesPerWeek,
    };
  }

  if (frequency.unit === "WEEK") {
    return {
      ...withTime,
      frequency: "weekdays",
      weekdays: frequency.weekdays,
      weeks: frequency.interval,
    };
  }

  if (frequency.unit === "DAY" && frequency.interval === 1) {
    return { ...withTime, frequency: "daily" };
  }

  return {
    ...withTime,
    everyInterval: frequency.interval,
    everyUnit: frequency.unit,
    frequency: "every",
  };
}

export function isTaskFormValid(state: TaskFormState): boolean {
  return !Object.values(taskFormErrors(state)).some(Boolean);
}

// Spec 173 FR 5-11: the same limits as the API, so the form says what is wrong before the call.
export function taskFormErrors(state: TaskFormState): TaskFormErrors {
  const name = state.name.trim();
  const once = state.frequency === "once";
  const everyLimit = ROUTINE_INTERVAL_LIMITS[state.everyUnit];

  return {
    dates:
      !state.startDate ||
      outOfRange(state.startDate) ||
      (!once &&
        state.endDate !== "" &&
        (outOfRange(state.endDate) || state.endDate < state.startDate)),
    interval:
      state.frequency === "every" &&
      (state.everyInterval < 1 || state.everyInterval > everyLimit),
    name: name.length === 0 || name.length > ROUTINE_TASK_NAME_MAX,
    notes: state.notes.trim().length > ROUTINE_TASK_NOTES_MAX,
    time: state.timeChoice === "exact" && !TIME_PATTERN.test(state.timeText),
    times:
      state.frequency === "timesPerWeek" &&
      (state.times < 1 || state.times > ROUTINE_MAX_TIMES_PER_WEEK),
    weekdays:
      state.frequency === "weekdays" &&
      normalizeWeekdays(state.weekdays).length === 0,
    weeks:
      state.frequency === "weekdays" &&
      (state.weeks < 1 || state.weeks > ROUTINE_INTERVAL_LIMITS.WEEK),
  };
}

// Spec 173 FR 27, 28: the form kinds as the API frequency. All seven days every week is "every day".
export function toTaskFrequency(state: TaskFormState): TaskFrequency {
  switch (state.frequency) {
    case "daily":
      return { interval: 1, kind: "INTERVAL", unit: "DAY" };
    case "every":
      return {
        interval: state.everyInterval,
        kind: "INTERVAL",
        unit: state.everyUnit,
      };
    case "once":
      return { kind: "ONCE" };
    case "timesPerWeek":
      return { kind: "TIMES_PER_WEEK", timesPerWeek: state.times };
    case "weekdays":
      return collapseFrequency({
        interval: state.weeks,
        kind: "INTERVAL",
        unit: "WEEK",
        weekdays: normalizeWeekdays(state.weekdays),
      });
  }
}

// The body of a create (and, with the id added by the caller, an update): `frequency`, `time` and `assigneeIds` go
// whole; a one-time task carries no end date; a personal routine sends no assignees.
export function toTaskInput(
  state: TaskFormState,
  isFamily: boolean,
): CreateRoutineTaskInput {
  const once = state.frequency === "once";

  return {
    assigneeIds: isFamily ? state.assigneeIds : [],
    endDate: once || state.endDate === "" ? null : state.endDate,
    frequency: toTaskFrequency(state),
    name: state.name.trim(),
    notes: emptyToNull(state.notes),
    startDate: state.startDate,
    time: toTaskTime(state),
  };
}

export function toTaskTime(state: TaskFormState): TaskTime {
  if (state.timeChoice === "exact") {
    return { kind: "EXACT", time: state.timeText };
  }

  return state.timeChoice === "period"
    ? { kind: "PERIOD", period: state.period }
    : { kind: "ANY" };
}

function applyTime(state: TaskFormState, time: TaskTime): TaskFormState {
  if (time.kind === "EXACT") {
    return { ...state, timeChoice: "exact", timeText: time.time };
  }

  return time.kind === "PERIOD"
    ? { ...state, period: time.period, timeChoice: "period" }
    : { ...state, timeChoice: "any" };
}

function outOfRange(day: string): boolean {
  return day < ROUTINE_MIN_DATE || day > ROUTINE_MAX_DATE;
}
