import {
  RoutineSummary,
  RoutineTask,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export function routineFixture(
  overrides: Partial<RoutineSummary> = {},
): RoutineSummary {
  return {
    archivedAt: null,
    assigneeIds: ["u-1", "u-2"],
    color: "teal",
    description: "Chores split between us.",
    icon: "home",
    id: "r-1",
    name: "House",
    owner: { id: "f-1", name: "Family One", type: OwnerType.FAMILY },
    readOnly: false,
    taskCount: 6,
    taskPreview: ["Clean the bathroom", "Do the dishes", "Make the bed"],
    ...overrides,
  };
}

export function taskFixture(overrides: Partial<RoutineTask> = {}): RoutineTask {
  return {
    archivedAt: null,
    assigneeIds: ["u-1"],
    assignmentMode: "ASSIGNEES",
    commentCount: 0,
    endDate: null,
    frequency: {
      interval: 1,
      kind: "INTERVAL",
      unit: "WEEK",
      weekdays: [1, 3, 5],
    },
    history: null,
    id: "t-1",
    lastDoneBefore: null,
    linkedExpenseCount: 0,
    maintenance: { automatic: true, value: false },
    markCount: 0,
    name: "Take out the trash",
    nextDueDate: null,
    notes: "Recycling on Wednesday",
    roomId: null,
    rotation: null,
    routineId: "r-1",
    scheduleChangedOn: null,
    scheduleMode: "CALENDAR",
    startDate: "2026-12-21",
    stockItems: [],
    stockMode: "AUTO",
    time: { kind: "EXACT", time: "20:00" },
    weight: 2,
    ...overrides,
  };
}

export const ownersFixture = [
  { archived: false, id: "u-1", name: "Ana", type: OwnerType.USER },
  { archived: false, id: "f-1", name: "Family One", type: OwnerType.FAMILY },
];
