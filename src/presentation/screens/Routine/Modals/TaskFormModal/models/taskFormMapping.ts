import {
  CreateRoutineTaskInput,
  ROUTINE_INTERVAL_LIMITS,
  ROUTINE_MAX_DATE,
  ROUTINE_MAX_TIMES_PER_WEEK,
  ROUTINE_MIN_DATE,
  ROUTINE_ROTATION_MAX_MEMBERS,
  ROUTINE_ROTATION_MIN_MEMBERS,
  ROUTINE_TASK_NAME_MAX,
  ROUTINE_TASK_NOTES_MAX,
  RoutineAssignmentMode,
  RoutineDayPeriod,
  RoutineRotationInput,
  RoutineRotationUnit,
  RoutineTask,
  TaskFrequency,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import { emptyToNull } from "@domain/services/routine/routineInput";
import {
  routineRotationAnchor,
  routineRotationStartFor,
} from "@domain/services/routine/routineRotation";
import { isoWeekday } from "@domain/services/routine/routineSchedule";
import {
  collapseFrequency,
  normalizeWeekdays,
} from "@domain/services/routine/routineWeekdays";
import { ROUTINE_WEIGHT } from "@domain/services/routine/routineWeight";
import { FrequencyChoice } from "@screens/Routine/components/FrequencyKindButtons";

export type EveryUnit = "DAY" | "MONTH" | "YEAR";
export interface TaskFormErrors {
  dates: boolean;
  interval: boolean;
  name: boolean;
  notes: boolean;
  // Spec 175 FR 3, 16: fewer than 2 or more than 20 members, a start outside the list, a unit the frequency refuses.
  rotation: boolean;
  time: boolean;
  times: boolean;
  weekdays: boolean;
  weeks: boolean;
}

// What the form sends: a create has no `null` rotation, an edit back to People sends `rotation: null` (spec 175).
export type TaskFormInput = Omit<CreateRoutineTaskInput, "rotation"> & {
  rotation?: null | RoutineRotationInput;
};

export interface TaskFormState {
  assigneeIds: string[];
  assignMode: RoutineAssignmentMode;
  // "" = no end date.
  endDate: string;
  everyInterval: number;
  everyUnit: EveryUnit;
  frequency: FrequencyChoice;
  name: string;
  notes: string;
  period: RoutineDayPeriod;
  // Spec 175: the ordered members, who starts and the unit (only used with the ROTATION mode).
  rotationMemberIds: string[];
  rotationStartId: string;
  rotationUnit: RoutineRotationUnit;
  startDate: string;
  timeChoice: TimeChoice;
  times: number;
  timeText: string;
  weekdays: number[];
  weeks: number;
  // Spec 176: 1-5 (family routines only, the picker is hidden on a personal one).
  weight: number;
}

export type TimeChoice = "any" | "exact" | "period";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function defaultTaskForm(today: string): TaskFormState {
  return {
    assigneeIds: [],
    assignMode: "ASSIGNEES",
    endDate: "",
    everyInterval: 2,
    everyUnit: "DAY",
    frequency: "daily",
    name: "",
    notes: "",
    period: "MORNING",
    rotationMemberIds: [],
    rotationStartId: "",
    rotationUnit: "OCCURRENCE",
    startDate: today,
    timeChoice: "any",
    times: 2,
    timeText: "",
    weekdays: [isoWeekday(today)],
    weeks: 1,
    weight: ROUTINE_WEIGHT.DEFAULT,
  };
}

// "2000" -> "20:00": only digits, the colon after the hour.
export function formatTimeInput(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 4);

  return digits.length > 2
    ? `${digits.slice(0, 2)}:${digits.slice(2)}`
    : digits;
}

// Spec 184 FR 11: the frequency and the time of a template task as a form (the review adjusts them with the 173 fields).
export function formFromFrequencyTime(
  frequency: TaskFrequency,
  time: TaskTime,
  today: string,
): TaskFormState {
  return applyFrequency(applyTime(defaultTaskForm(today), time), frequency);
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
    weight: task.weight,
  };
  return applyFrequency(
    applyTime(applyRotation(base, task, today), task.time),
    task.frequency,
  );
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
    rotation: rotationInvalid(state),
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

// A weekly goal rotates only each week (FR 3).
export function toRotationUnit(state: TaskFormState): RoutineRotationUnit {
  return state.frequency === "timesPerWeek" ? "WEEK" : state.rotationUnit;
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
  wasRotation = false,
): TaskFormInput {
  const once = state.frequency === "once";
  const rotating = isFamily && state.assignMode === "ROTATION";
  const base = {
    endDate: once || state.endDate === "" ? null : state.endDate,
    frequency: toTaskFrequency(state),
    name: state.name.trim(),
    notes: emptyToNull(state.notes),
    startDate: state.startDate,
    time: toTaskTime(state),
    // Spec 176 FR 2: a personal task sends no weight (the API keeps 2 and refuses another value).
    ...(isFamily ? { weight: state.weight } : {}),
  };

  // Spec 175 FR 2, 4: a rotation sends no assignees; going back to People on an edit sends `rotation: null`.
  if (rotating) {
    return {
      ...base,
      assigneeIds: [],
      rotation: {
        memberIds: state.rotationMemberIds,
        startMemberId: state.rotationStartId,
        unit: toRotationUnit(state),
      },
    };
  }

  return {
    ...base,
    assigneeIds: isFamily ? state.assigneeIds : [],
    ...(isFamily && wasRotation ? { rotation: null } : {}),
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

function applyFrequency(
  withTime: TaskFormState,
  frequency: TaskFrequency,
): TaskFormState {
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

// Spec 175 FR 10, 16: an edit shows the order as stored and "Starts with" = whoever has the turn on the anchor date under
// the stored settings, so an edit that only reorders keeps today's person.
function applyRotation(
  state: TaskFormState,
  task: RoutineTask,
  today: string,
): TaskFormState {
  const { rotation } = task;

  if (task.assignmentMode !== "ROTATION" || rotation === null) {
    return state;
  }

  const anchor = routineRotationAnchor(task, today);
  const start =
    routineRotationStartFor({ ...task, rotation }, anchor) ??
    rotation.memberIds[rotation.anchorPosition] ??
    rotation.memberIds[0] ??
    "";

  return {
    ...state,
    assigneeIds: [],
    assignMode: "ROTATION",
    rotationMemberIds: rotation.memberIds,
    rotationStartId: start,
    rotationUnit: rotation.unit,
  };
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

function rotationInvalid(state: TaskFormState): boolean {
  if (state.assignMode !== "ROTATION") {
    return false;
  }

  const count = state.rotationMemberIds.length;

  return (
    count < ROUTINE_ROTATION_MIN_MEMBERS ||
    count > ROUTINE_ROTATION_MAX_MEMBERS ||
    !state.rotationMemberIds.includes(state.rotationStartId) ||
    state.frequency === "once"
  );
}
