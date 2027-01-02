import {
  CreateRoutineTaskInput,
  ROUTINE_INTERVAL_LIMITS,
  ROUTINE_LAST_DONE_MAX_YEARS,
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
  RoutineScheduleMode,
  RoutineTask,
  TaskFrequency,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import {
  RoutineGoalInput,
  RoutineGoalUnit,
} from "@domain/entities/routine/RoutineGoalEntities";
import { RoutineStockMode } from "@domain/entities/routine/RoutineStockEntities";
import {
  isGoalLabelValid,
  parseGoalAmount,
} from "@domain/services/routine/routineGoalAmount";
import { emptyToNull } from "@domain/services/routine/routineInput";
import { isMaintenance } from "@domain/services/routine/routineMaintenanceRule";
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
import { localToday } from "@screens/Routine/models/dates";

import {
  defaultExpensePlanForm,
  expensePlanEligible,
  ExpensePlanForm,
  expensePlanInvalid,
  initialExpensePlanForm,
  toExpensePlanInput,
} from "./expensePlanForm";
import { linksFromTask, StockFormLink, toStockInputs } from "./stockTaskForm";

export type EveryUnit = "DAY" | "MONTH" | "YEAR";
// What the saved task was, for the body of an edit (a create has none of these).
export interface ExistingTask {
  editing: boolean;
  wasFloating: boolean;
}

export interface TaskFormErrors {
  dates: boolean;
  // Spec 188: the recurring expense card is on without a value, a category or an account or card.
  expensePlan: boolean;
  // Spec 191: the goal is on with an amount, a step or a unit name the API would refuse.
  goal: boolean;
  interval: boolean;
  // Spec 185 FR 14: "Last time done on" after today or more than 10 years back.
  lastDone: boolean;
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
  // Spec 191: the quantity goal block (personal routines only). Amount and step are typed text (the locale's separator);
  // `goalHad` = the task had a goal when the form opened (turning it off on an edit sends `goal: null`).
  goalAmount: string;
  goalHad: boolean;
  goalOn: boolean;
  goalStep: string;
  goalUnit: RoutineGoalUnit;
  goalUnitLabel: string;
  // Spec 185 FR 14: "" = not typed; only sent while the task counts from the last time done.
  lastDoneBefore: string;
  // Spec 185 FR 18: the owner's choice; `null` = automatic. `maintenanceTouched` = the choice changed in this form (an edit
  // sends it, `null` included, so "Back to automatic" reaches the API).
  maintenance: boolean | null;
  maintenanceTouched: boolean;
  name: string;
  notes: string;
  period: RoutineDayPeriod;
  // Spec 188: the "Recurring expense" card.
  plan: ExpensePlanForm;
  // Spec 185 FR 5: the room of the task, `null` = no room.
  roomId: null | string;
  // Spec 175: the ordered members, who starts and the unit (only used with the ROTATION mode).
  rotationMemberIds: string[];
  rotationStartId: string;
  rotationUnit: RoutineRotationUnit;
  // Spec 185 FR 10: a calendar task or one that counts from the last time done.
  scheduleMode: RoutineScheduleMode;
  startDate: string;
  // Spec 186 FR 3-6: the stock items the task takes out (up to 5), how, and whether the list changed in this form (an edit that
  // never touched it sends nothing, so the links stay as they are).
  stockItems: StockFormLink[];
  stockMode: RoutineStockMode;
  stockTouched: boolean;
  timeChoice: TimeChoice;
  times: number;
  timeText: string;
  weekdays: number[];
  weeks: number;
  // Spec 176: 1-5 (family routines only, the picker is hidden on a personal one).
  weight: number;
}

export type TimeChoice = "any" | "exact" | "period";

const NEW_TASK: ExistingTask = { editing: false, wasFloating: false };

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// Spec 185 FR 10: the frequencies a task can count from the last time done: every N days, weeks without fixed days, months and
// years (a daily task is every day, an interval of 1). A one-time task and a weekly goal cannot.
export function canCountFromLastDone(state: TaskFormState): boolean {
  return (
    state.frequency === "daily" ||
    state.frequency === "every" ||
    state.frequency === "weekdays"
  );
}

export function defaultTaskForm(today: string): TaskFormState {
  return {
    assigneeIds: [],
    assignMode: "ASSIGNEES",
    endDate: "",
    everyInterval: 2,
    everyUnit: "DAY",
    frequency: "daily",
    goalAmount: "",
    goalHad: false,
    goalOn: false,
    goalStep: "1",
    goalUnit: "GLASSES",
    goalUnitLabel: "",
    lastDoneBefore: "",
    maintenance: null,
    maintenanceTouched: false,
    name: "",
    notes: "",
    period: "MORNING",
    plan: defaultExpensePlanForm(),
    roomId: null,
    rotationMemberIds: [],
    rotationStartId: "",
    rotationUnit: "OCCURRENCE",
    scheduleMode: "CALENDAR",
    startDate: today,
    stockItems: [],
    stockMode: "AUTO",
    stockTouched: false,
    timeChoice: "any",
    times: 2,
    timeText: "",
    weekdays: [isoWeekday(today)],
    weeks: 1,
    weight: ROUTINE_WEIGHT.DEFAULT,
  };
}

// The switch the user sees: the stored choice, else what the rule says for this frequency and mode.
export function effectiveMaintenance(state: TaskFormState): boolean {
  return isMaintenance({
    frequency: toTaskFrequency(state),
    maintenance: state.maintenance,
    scheduleMode: isFromLastDone(state) ? "FROM_LAST_DONE" : "CALENDAR",
  }).value;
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
    ...goalFromTask(task),
    lastDoneBefore: task.lastDoneBefore ?? "",
    // Spec 185 FR 18: an automatic choice stays `null`, so the form shows the computed value and sends nothing.
    maintenance: task.maintenance.automatic ? null : task.maintenance.value,
    name: task.name,
    notes: task.notes ?? "",
    plan: initialExpensePlanForm(task),
    roomId: task.roomId,
    scheduleMode: task.scheduleMode,
    startDate: task.startDate,
    stockItems: linksFromTask(task.stockItems),
    stockMode: task.stockMode,
    weekdays: [isoWeekday(task.startDate)],
    weight: task.weight,
  };
  const form = applyFrequency(
    applyTime(applyRotation(base, task, today), task.time),
    task.frequency,
  );

  // A floating week has no fixed days: keep the default day for when the switch goes back off.
  return form.weekdays.length === 0
    ? { ...form, weekdays: base.weekdays }
    : form;
}

// Spec 191 FR 1: a goal needs `INTERVAL` + `CALENDAR`; "X times a week", "Once" and "From the last time" are off.
export function goalAllowsFrequency(frequency: FrequencyChoice): boolean {
  return frequency !== "once" && frequency !== "timesPerWeek";
}

// "Other…" needs its name; the amount error the field shows inline ("Copos aceitam só inteiros").
export function goalAmountError(
  state: TaskFormState,
  field: "goalAmount" | "goalStep",
): "RANGE" | "SCALE" | null {
  if (!state.goalOn || state[field].trim() === "") {
    return null;
  }

  const parsed = parseGoalAmount(state[field], state.goalUnit);

  return parsed.ok ? null : parsed.reason;
}

// Spec 191: what the goal block asks for, for the form and the API (`undefined` = nothing to send).
export function goalInvalid(state: TaskFormState): boolean {
  if (!state.goalOn) {
    return false;
  }

  const amount = parseGoalAmount(state.goalAmount, state.goalUnit);
  const step = parseGoalAmount(state.goalStep, state.goalUnit);

  return (
    !amount.ok ||
    !step.ok ||
    !isGoalLabelValid(state.goalUnit, state.goalUnitLabel) ||
    !goalAllowsFrequency(state.frequency) ||
    isFromLastDone(state)
  );
}

export function isFromLastDone(state: TaskFormState): boolean {
  return state.scheduleMode === "FROM_LAST_DONE" && canCountFromLastDone(state);
}

export function isTaskFormValid(
  state: TaskFormState,
  today = localToday(),
): boolean {
  return !Object.values(taskFormErrors(state, today)).some(Boolean);
}

// Spec 188 FR 1: the card shows for the frequencies that can carry a plan, and for a task that already has an active one (so it
// can be switched off when the repeat changed to one that cannot carry it).
export function planShown(state: TaskFormState): boolean {
  return expensePlanEligible(toTaskFrequency(state)) || state.plan.hadActive;
}

// Spec 173 FR 5-11: the same limits as the API, so the form says what is wrong before the call.
export function taskFormErrors(
  state: TaskFormState,
  today = localToday(),
): TaskFormErrors {
  const name = state.name.trim();
  const once = state.frequency === "once";
  const everyLimit = ROUTINE_INTERVAL_LIMITS[state.everyUnit];
  const floating = isFromLastDone(state);

  return {
    dates: floating
      ? state.endDate !== "" && outOfRange(state.endDate)
      : !state.startDate ||
        outOfRange(state.startDate) ||
        (!once &&
          state.endDate !== "" &&
          (outOfRange(state.endDate) || state.endDate < state.startDate)),
    // A task that counts from the last time done has no start date to check (the API sets it).
    expensePlan: planShown(state) && expensePlanInvalid(state.plan),
    goal: goalInvalid(state),
    interval:
      state.frequency === "every" &&
      (state.everyInterval < 1 || state.everyInterval > everyLimit),
    lastDone:
      floating &&
      state.lastDoneBefore !== "" &&
      lastDoneOutOfRange(state.lastDoneBefore, today),
    name: name.length === 0 || name.length > ROUTINE_TASK_NAME_MAX,
    notes: state.notes.trim().length > ROUTINE_TASK_NOTES_MAX,
    rotation: rotationInvalid(state),
    time: state.timeChoice === "exact" && !TIME_PATTERN.test(state.timeText),
    times:
      state.frequency === "timesPerWeek" &&
      (state.times < 1 || state.times > ROUTINE_MAX_TIMES_PER_WEEK),
    weekdays:
      state.frequency === "weekdays" &&
      !floating &&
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
      // Spec 185: counting from the last time done a week has no fixed days (the API refuses the key).
      if (isFromLastDone(state)) {
        return {
          interval: state.weeks,
          kind: "INTERVAL",
          unit: "WEEK",
          weekdays: [],
        };
      }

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
  existing: ExistingTask = NEW_TASK,
): TaskFormInput {
  const once = state.frequency === "once";
  const rotating = isFamily && state.assignMode === "ROTATION";
  const base = {
    endDate: once || state.endDate === "" ? null : state.endDate,
    frequency: toTaskFrequency(state),
    name: state.name.trim(),
    notes: emptyToNull(state.notes),
    ...scheduleFields(state, existing),
    ...(existing.editing || state.roomId !== null
      ? { roomId: state.roomId }
      : {}),
    ...(state.maintenanceTouched ? { maintenance: state.maintenance } : {}),
    ...stockFields(state, existing),
    ...planFields(state),
    ...(isFamily ? {} : goalFields(state)),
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

// Spec 191 FR 1: the goal of the block; `null` removes it on an edit that switched it off, nothing otherwise.
function goalFields(state: TaskFormState): { goal?: null | RoutineGoalInput } {
  if (!state.goalOn) {
    return state.goalHad ? { goal: null } : {};
  }

  const amount = parseGoalAmount(state.goalAmount, state.goalUnit);
  const step = parseGoalAmount(state.goalStep, state.goalUnit);

  if (!amount.ok || !step.ok) {
    return {};
  }

  return {
    goal: {
      amount: amount.value,
      step: step.value,
      unit: state.goalUnit,
      ...(state.goalUnit === "CUSTOM"
        ? { unitLabel: state.goalUnitLabel.trim() }
        : {}),
    },
  };
}

function goalFromTask(
  task: RoutineTask,
): Pick<
  TaskFormState,
  | "goalAmount"
  | "goalHad"
  | "goalOn"
  | "goalStep"
  | "goalUnit"
  | "goalUnitLabel"
> {
  const { goal } = task;

  return {
    goalAmount: goal ? String(goal.amount) : "",
    goalHad: goal !== undefined,
    goalOn: goal !== undefined,
    goalStep: goal ? String(goal.step) : "1",
    goalUnit: goal?.unit ?? "GLASSES",
    goalUnitLabel: goal?.unitLabel ?? "",
  };
}

// Spec 185 FR 14: a day up to today and at most ten years back.
function lastDoneOutOfRange(day: string, today: string): boolean {
  const [year, month, date] = today.split("-");
  const oldest = `${String(Number(year) - ROUTINE_LAST_DONE_MAX_YEARS).padStart(4, "0")}-${month}-${date}`;

  return day > today || day < oldest;
}

function outOfRange(day: string): boolean {
  return day < ROUTINE_MIN_DATE || day > ROUTINE_MAX_DATE;
}

// Spec 188 FR 1: the plan the card asks for (`null` removes an active one); nothing when the card is hidden or untouched.
function planFields(state: TaskFormState) {
  if (!planShown(state)) {
    return {};
  }

  const expensePlan = toExpensePlanInput(state.plan, state.name);

  return expensePlan === undefined ? {} : { expensePlan };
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

// Spec 185 FR 10, 14: a task that counts from the last time done sends the mode and "last time done" (no start date); a calendar
// task sends its start date, and one that leaves the mode on an edit sends `CALENDAR` and clears "last time done".
function scheduleFields(state: TaskFormState, existing: ExistingTask) {
  if (isFromLastDone(state)) {
    const lastDone = state.lastDoneBefore;
    // An edit that empties the field clears it; a create just leaves it out.
    const clears = lastDone === "" && existing.editing;

    return {
      scheduleMode: "FROM_LAST_DONE" as const,
      ...(lastDone === "" ? {} : { lastDoneBefore: lastDone }),
      ...(clears ? { lastDoneBefore: null } : {}),
    };
  }

  return {
    startDate: state.startDate,
    ...(existing.wasFloating
      ? { lastDoneBefore: null, scheduleMode: "CALENDAR" as const }
      : {}),
  };
}

// Spec 186 FR 3-6: the mode always (it is only used with a link); the whole list only when the form changed it (`[]` clears it),
// and a create sends it only when there is a link.
function stockFields(state: TaskFormState, existing: ExistingTask) {
  const sendList =
    state.stockTouched && (existing.editing || state.stockItems.length > 0);

  return {
    stockMode: state.stockMode,
    ...(sendList ? { stockItems: toStockInputs(state.stockItems) } : {}),
  };
}
