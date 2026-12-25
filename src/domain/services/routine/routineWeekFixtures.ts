import {
  RoutineOccurrence,
  RoutineRef,
  RoutineTaskMark,
  RoutineWeek,
  RoutineWeekGoal,
  RoutineWeekItem,
  RoutineWeekPerson,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { RoutineClock } from "./routineOccurrence";

// Keep in step with the API fixtures `WeekOccurrences/fixtures.ts`: the same week (Monday 2026-12-21), the same people
// (the viewer `user-a`, the members `user-b` and `user-c`) and the same clock (Wednesday 23, 10:00).
export const WEEK_MONDAY = "2026-12-21";
export const WEEK_TODAY = "2026-12-23";
export const WEEK_DAYS = [
  "2026-12-21",
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
  "2026-12-27",
];
export const WEEK_CLOCK: RoutineClock = { minutes: 600, today: WEEK_TODAY };
export const VIEWER = "user-a";

export const WEEK_PEOPLE: RoutineWeekPerson[] = [
  { kind: "VIEWER", name: "Alex", userId: "user-a" },
  { kind: "MEMBER", name: "Sam", userId: "user-b" },
  { kind: "MEMBER", name: "Taylor", userId: "user-c" },
  { kind: "FORMER_MEMBER", name: "Lee", userId: "user-d" },
];

export const WEEK_ROUTINES: Record<string, RoutineRef> = {
  "routine-f": {
    color: "#4F5BD5",
    icon: "home",
    name: "House",
    owner: { id: "fam-1", name: "Family One", type: OwnerType.FAMILY },
    readOnly: false,
  },
  "routine-g": {
    color: "#0E6B4F",
    icon: "paw",
    name: "Pets",
    owner: { id: "fam-1", name: "Family One", type: OwnerType.FAMILY },
    readOnly: false,
  },
  "routine-p": {
    color: "#A8325A",
    icon: "run",
    name: "Workout",
    owner: { id: VIEWER, name: "", type: OwnerType.USER },
    readOnly: false,
  },
};

const EXACT: TaskTime = { kind: "EXACT", time: "20:00" };

export function buildWeek(overrides: Partial<RoutineWeek> = {}): RoutineWeek {
  return {
    alerts: [],
    days: WEEK_DAYS,
    items: [],
    people: WEEK_PEOPLE,
    rooms: [],
    routines: WEEK_ROUTINES,
    showUnassigned: true,
    timeZone: "UTC",
    today: WEEK_TODAY,
    week: WEEK_MONDAY,
    weekGoals: [],
    ...overrides,
  };
}

export function weekGoal(
  taskId: string,
  overrides: Partial<RoutineWeekGoal> = {},
): RoutineWeekGoal {
  return {
    done: 0,
    missed: null,
    routineId: "routine-p",
    rowUserId: VIEWER,
    target: 3,
    task: { frequencyKind: "TIMES_PER_WEEK", name: taskId },
    taskId,
    ...overrides,
  };
}

export function weekItem(
  taskId: string,
  dueDate: string,
  overrides: Partial<RoutineWeekItem> & {
    name?: string;
    time?: TaskTime;
  } = {},
): RoutineWeekItem {
  const { name, time, ...rest } = overrides;
  const item: RoutineOccurrence = {
    canRequest: false,
    dueDate,
    maintenance: false,
    mark: null,
    missedOn: null,
    override: null,
    ownerUserId: VIEWER,
    request: null,
    roomId: null,
    routineId: "routine-f",
    state: "PENDING",
    stockItems: [],
    stockMode: "AUTO",
    task: {
      assigneeIds: [VIEWER],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "INTERVAL",
      name: name ?? taskId,
      rotationNext: null,
      rotationUnit: null,
      time: time ?? EXACT,
      weight: 1,
    },
    taskId,
    turnUserId: null,
    week: null,
  };

  return { ...item, rowUserId: VIEWER, ...rest };
}

export function weekMark(
  overrides: Partial<RoutineTaskMark> = {},
): RoutineTaskMark {
  return {
    doneById: VIEWER,
    doneOn: WEEK_TODAY,
    id: "mark-1",
    markedAt: "2026-12-23T12:00:00Z",
    markedById: VIEWER,
    note: null,
    skipReason: null,
    skipReasonKey: null,
    status: "DONE",
    turnUserId: null,
    weight: null,
    ...overrides,
  };
}
