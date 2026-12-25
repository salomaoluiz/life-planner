import {
  RoutineOccurrence,
  RoutineOverdue,
  RoutineOverdueItem,
  RoutineRef,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export const OVERDUE_ME = "user-me";
export const OVERDUE_SAM = "user-sam";
export const OVERDUE_ANA = "user-ana";
export const OVERDUE_TODAY = "2026-12-24";

export const OVERDUE_ROUTINES: Record<string, RoutineRef> = {
  "routine-family": {
    color: "#0E6B4F",
    icon: "home",
    name: "House",
    owner: { id: "family-1", name: "Family", type: OwnerType.FAMILY },
    readOnly: false,
  },
  "routine-personal": {
    color: "#4F5BD5",
    icon: "dumbbell",
    name: "Personal",
    owner: { id: OVERDUE_ME, name: "", type: OwnerType.USER },
    readOnly: false,
  },
};

export function buildOverdue(
  overrides: Partial<RoutineOverdue> = {},
): RoutineOverdue {
  return {
    alerts: [],
    counts: { byUser: {}, mine: 0, missed: 0, total: 0, unassigned: 0 },
    markWindowStart: "2026-12-17",
    missed: [],
    overdue: [],
    people: [
      { kind: "VIEWER", name: "Me", userId: OVERDUE_ME },
      { kind: "MEMBER", name: "Ana", userId: OVERDUE_ANA },
      { kind: "MEMBER", name: "Sam", userId: OVERDUE_SAM },
    ],
    rooms: [],
    routines: OVERDUE_ROUTINES,
    timeZone: "UTC",
    today: OVERDUE_TODAY,
    ...overrides,
  };
}

export function overdueItem(
  taskId: string,
  dueDate: string,
  overrides: Partial<RoutineOverdueItem> & { name?: string } = {},
): RoutineOverdueItem {
  const { name, ...rest } = overrides;
  const base: RoutineOccurrence = {
    canRequest: false,
    dueDate,
    maintenance: false,
    mark: null,
    missedOn: null,
    override: null,
    ownerUserId: OVERDUE_ME,
    request: null,
    roomId: null,
    routineId: "routine-family",
    state: "OVERDUE",
    stockItems: [],
    stockMode: "AUTO",
    task: {
      assigneeIds: [],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "INTERVAL",
      name: name ?? taskId,
      rotationNext: null,
      rotationUnit: null,
      time: { kind: "ANY" },
      weight: 2,
    },
    taskId,
    turnUserId: null,
    week: null,
  };

  return {
    ...base,
    missedBy: null,
    // A missed item always carries the day it flipped.
    missedOn: rest.state === "MISSED" ? dueDate : null,
    ...rest,
  };
}
