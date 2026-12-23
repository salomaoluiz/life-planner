import {
  RoutineRotation,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";

import { LoadTask, WeekRange } from "./routineLoad";

// Spec 176: the shared fixtures of the load rules, copied from the API fixtures (keep in step with the API fixtures). Fake ids only.
export interface LoadFixture {
  expected: {
    balanced: boolean;
    planned: Record<string, number>;
    spread: number;
    suggestions: { spreadAfter: number; taskId: string; toUserId: string }[];
    unassigned: number;
  };
  input: { memberIds: string[]; tasks: LoadTask[]; week: WeekRange };
  name: string;
}

const WEEK: WeekRange = { from: "2026-12-21", to: "2026-12-27" };
const DAILY: TaskFrequency = {
  interval: 1,
  kind: "INTERVAL",
  unit: "DAY",
};
const MON_TO_FRI: TaskFrequency = {
  interval: 1,
  kind: "INTERVAL",
  unit: "WEEK",
  weekdays: [1, 2, 3, 4, 5],
};

function rotationTask(
  id: string,
  weight: number,
  frequency: TaskFrequency,
  memberIds: string[],
  unit: RoutineRotation["unit"] = "OCCURRENCE",
  overrides: Partial<LoadTask> = {},
): LoadTask {
  return task({
    assignmentMode: "ROTATION",
    frequency,
    id,
    name: `Rotation ${id}`,
    rotation: { anchorDate: "2026-12-21", anchorPosition: 0, memberIds, unit },
    weight,
    ...overrides,
  });
}
function task(
  overrides: Partial<LoadTask> & Pick<LoadTask, "id" | "name" | "weight">,
): LoadTask {
  return {
    assigneeIds: [],
    assignmentMode: "ASSIGNEES",
    endDate: null,
    frequency: weekly(1),
    rotation: null,
    routineId: "routine-1",
    routineName: "House",
    startDate: "2026-12-01",
    ...overrides,
  };
}
function weekly(...weekdays: number[]): TaskFrequency {
  return { interval: 1, kind: "INTERVAL", unit: "WEEK", weekdays };
}

const ME = "user-me";
const MARINA = "user-marina";
const PEDRO = "user-pedro";

// Totals reproduce the spec acceptance numbers (21 / 8 / 5, unassigned 14): you = 4 + 3 + 3 + 2 + 2 + 7 (rotation),
// Marina = 3 + 5, Pedro = 5. The rotation tasks (weight 1, by occurrence) are tuned to give 7 / 5 / 5.
const ARTIFACT_WEEK: LoadFixture = {
  expected: {
    balanced: false,
    planned: { [MARINA]: 8, [ME]: 21, [PEDRO]: 5 },
    spread: 16,
    suggestions: [
      { spreadAfter: 9, taskId: "bathroom", toUserId: PEDRO },
      { spreadAfter: 10, taskId: "vacuum", toUserId: PEDRO },
      { spreadAfter: 10, taskId: "kitchen", toUserId: PEDRO },
    ],
    unassigned: 14,
  },
  input: {
    memberIds: [ME, MARINA, PEDRO],
    tasks: [
      task({
        assigneeIds: [ME],
        id: "bathroom",
        name: "Clean the bathroom",
        weight: 4,
      }),
      task({
        assigneeIds: [ME],
        id: "kitchen",
        name: "Wash the kitchen",
        weight: 3,
      }),
      task({
        assigneeIds: [ME],
        id: "vacuum",
        name: "Vacuum the floor",
        weight: 3,
      }),
      task({
        assigneeIds: [ME],
        id: "linen",
        name: "Change the bed linen",
        weight: 2,
      }),
      task({
        assigneeIds: [ME],
        frequency: weekly(2, 5),
        id: "plants",
        name: "Water the plants",
        weight: 1,
      }),
      task({
        assigneeIds: [MARINA],
        id: "groceries",
        name: "Buy groceries",
        weight: 3,
      }),
      task({
        assigneeIds: [ME, PEDRO],
        frequency: DAILY,
        id: "walk",
        name: "Walk the dog",
        weight: 2,
      }),
      rotationTask("a", 1, DAILY, [ME, MARINA, PEDRO]),
      rotationTask("b", 1, MON_TO_FRI, [ME, MARINA, PEDRO]),
      rotationTask("c", 1, MON_TO_FRI, [ME, PEDRO, MARINA]),
    ],
    week: WEEK,
  },
  name: "ARTIFACT_WEEK",
};

// Equal spread after the move: weight, then task name; equal targets: list order.
const TIES: LoadFixture = {
  expected: {
    balanced: false,
    planned: { "user-a": 4, "user-b": 0, "user-c": 0 },
    spread: 4,
    suggestions: [
      { spreadAfter: 2, taskId: "alpha", toUserId: "user-b" },
      { spreadAfter: 2, taskId: "zeta", toUserId: "user-b" },
    ],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b", "user-c"],
    tasks: [
      task({ assigneeIds: ["user-a"], id: "zeta", name: "Zeta", weight: 2 }),
      task({ assigneeIds: ["user-a"], id: "alpha", name: "Alpha", weight: 2 }),
    ],
    week: WEEK,
  },
  name: "TIES",
};

const EMPTY_MEMBER: LoadFixture = {
  expected: {
    balanced: false,
    planned: { "user-a": 6, "user-b": 0 },
    spread: 6,
    suggestions: [
      { spreadAfter: 0, taskId: "first", toUserId: "user-b" },
      { spreadAfter: 0, taskId: "second", toUserId: "user-b" },
    ],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b"],
    tasks: [
      task({ assigneeIds: ["user-a"], id: "first", name: "First", weight: 3 }),
      task({
        assigneeIds: ["user-a"],
        id: "second",
        name: "Second",
        weight: 3,
      }),
    ],
    week: WEEK,
  },
  name: "EMPTY_MEMBER",
};

const TIMES_PER_WEEK_SINGLE: LoadFixture = {
  expected: {
    balanced: true,
    planned: { "user-a": 6, "user-b": 6 },
    spread: 0,
    suggestions: [],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b"],
    tasks: [
      task({
        assigneeIds: ["user-a"],
        frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 3 },
        id: "gym",
        name: "Gym",
        weight: 2,
      }),
      task({
        assigneeIds: ["user-b"],
        frequency: weekly(1, 3, 5),
        id: "dishes",
        name: "Dishes",
        weight: 2,
      }),
    ],
    week: WEEK,
  },
  name: "TIMES_PER_WEEK_SINGLE",
};

// The week's turn gets the whole target (week 21 is the anchor week: member a).
const TIMES_PER_WEEK_ROTATION: LoadFixture = {
  expected: {
    balanced: false,
    planned: { "user-a": 6, "user-b": 0 },
    spread: 6,
    suggestions: [],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b"],
    tasks: [
      rotationTask(
        "gym",
        2,
        { kind: "TIMES_PER_WEEK", timesPerWeek: 3 },
        ["user-a", "user-b"],
        "WEEK",
      ),
    ],
    week: WEEK,
  },
  name: "TIMES_PER_WEEK_ROTATION",
};

const ROTATION_OCCURRENCE: LoadFixture = {
  expected: {
    balanced: true,
    planned: { "user-a": 3, "user-b": 2, "user-c": 2 },
    spread: 1,
    suggestions: [],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b", "user-c"],
    tasks: [rotationTask("daily", 1, DAILY, ["user-a", "user-b", "user-c"])],
    week: WEEK,
  },
  name: "ROTATION_OCCURRENCE",
};

const MID_WEEK_START: LoadFixture = {
  expected: {
    balanced: false,
    planned: { "user-a": 4, "user-b": 0 },
    spread: 4,
    suggestions: [],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b"],
    tasks: [
      task({
        assigneeIds: ["user-a"],
        frequency: DAILY,
        id: "late",
        name: "Late start",
        startDate: "2026-12-24",
        weight: 1,
      }),
    ],
    week: WEEK,
  },
  name: "MID_WEEK_START",
};

const ENDED_MID_WEEK: LoadFixture = {
  expected: {
    balanced: false,
    planned: { "user-a": 3, "user-b": 0 },
    spread: 3,
    suggestions: [],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b"],
    tasks: [
      task({
        assigneeIds: ["user-a"],
        endDate: "2026-12-23",
        frequency: DAILY,
        id: "early",
        name: "Early end",
        weight: 1,
      }),
    ],
    week: WEEK,
  },
  name: "ENDED_MID_WEEK",
};

const ONCE_IN_WEEK: LoadFixture = {
  expected: {
    balanced: true,
    planned: { "user-a": 2, "user-b": 0 },
    spread: 2,
    suggestions: [],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b"],
    tasks: [
      task({
        assigneeIds: ["user-a"],
        frequency: { kind: "ONCE" },
        id: "once",
        name: "Once",
        startDate: "2026-12-25",
        weight: 2,
      }),
    ],
    week: WEEK,
  },
  name: "ONCE_IN_WEEK",
};

const SINGLE_MEMBER: LoadFixture = {
  expected: {
    balanced: true,
    planned: { "user-a": 9 },
    spread: 0,
    suggestions: [],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a"],
    tasks: [
      task({
        assigneeIds: ["user-a"],
        frequency: DAILY,
        id: "solo",
        name: "Solo",
        weight: 1,
      }),
      task({ assigneeIds: ["user-a"], id: "extra", name: "Extra", weight: 2 }),
    ],
    week: WEEK,
  },
  name: "SINGLE_MEMBER",
};

// Archived and ended tasks never reach the week: the repository leaves archived ones out and an ended one has no due date.
const ARCHIVED_EXCLUDED: LoadFixture = {
  expected: {
    balanced: true,
    planned: { "user-a": 2, "user-b": 2 },
    spread: 0,
    suggestions: [],
    unassigned: 0,
  },
  input: {
    memberIds: ["user-a", "user-b"],
    tasks: [
      task({ assigneeIds: ["user-a"], id: "a", name: "A", weight: 2 }),
      task({ assigneeIds: ["user-b"], id: "b", name: "B", weight: 2 }),
      task({
        assigneeIds: ["user-a"],
        endDate: "2026-12-10",
        frequency: DAILY,
        id: "old",
        name: "Old",
        weight: 5,
      }),
    ],
    week: WEEK,
  },
  name: "ARCHIVED_EXCLUDED",
};

export const ROUTINE_LOAD_FIXTURES: LoadFixture[] = [
  ARTIFACT_WEEK,
  TIES,
  EMPTY_MEMBER,
  TIMES_PER_WEEK_SINGLE,
  TIMES_PER_WEEK_ROTATION,
  ROTATION_OCCURRENCE,
  MID_WEEK_START,
  ENDED_MID_WEEK,
  ONCE_IN_WEEK,
  SINGLE_MEMBER,
  ARCHIVED_EXCLUDED,
];
