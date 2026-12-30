import {
  RoutineRotation,
  RoutineRotationUnit,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";

import { OwnerTask } from "./routineOccurrenceOwner";

// Mirror of back OccurrenceOwner/fixtures.ts (Spec 177 FR 1 as values): same inputs, same outputs.
export interface OwnerCase {
  expected: Record<string, null | string>;
  name: string;
  // The overrides by due date (user of the override).
  overrides: Record<string, string>;
  rotation: null | RoutineRotation;
  task: OwnerTask;
}

const MON_WED_FRI: TaskFrequency = {
  interval: 1,
  kind: "INTERVAL",
  unit: "WEEK",
  weekdays: [1, 3, 5],
};

function rotation(unit: RoutineRotationUnit): RoutineRotation {
  return {
    anchorDate: "2026-12-21",
    anchorPosition: 0,
    memberIds: ["A", "B", "C"],
    unit,
  };
}
function task(overrides: Partial<OwnerTask>): OwnerTask {
  return {
    assigneeIds: [],
    assignmentMode: "ASSIGNEES",
    endDate: null,
    frequency: MON_WED_FRI,
    id: "task-1",
    startDate: "2026-12-14",
    ...overrides,
  };
}

export const OWNER_CASES: OwnerCase[] = [
  {
    expected: { "2026-12-21": "A", "2026-12-23": "B", "2026-12-25": "C" },
    name: "rotation by occurrence, no override",
    overrides: {},
    rotation: rotation("OCCURRENCE"),
    task: task({ assignmentMode: "ROTATION" }),
  },
  {
    expected: { "2026-12-21": "A", "2026-12-23": "A", "2026-12-28": "B" },
    name: "rotation by week, no override",
    overrides: {},
    rotation: rotation("WEEK"),
    task: task({ assignmentMode: "ROTATION" }),
  },
  {
    expected: { "2026-12-21": "A", "2027-01-04": "B" },
    name: "rotation by month, no override",
    overrides: {},
    rotation: rotation("MONTH"),
    task: task({ assignmentMode: "ROTATION" }),
  },
  {
    expected: { "2026-12-21": "A", "2026-12-23": "C", "2026-12-25": "C" },
    name: "rotation by occurrence with an override to another member",
    overrides: { "2026-12-23": "C" },
    rotation: rotation("OCCURRENCE"),
    task: task({ assignmentMode: "ROTATION" }),
  },
  {
    expected: { "2026-12-21": "A", "2026-12-23": "B" },
    name: "rotation with an override equal to the computed owner",
    overrides: { "2026-12-23": "B" },
    rotation: rotation("OCCURRENCE"),
    task: task({ assignmentMode: "ROTATION" }),
  },
  {
    expected: { "2026-12-21": "U", "2026-12-23": "U" },
    name: "single assignee",
    overrides: {},
    rotation: null,
    task: task({ assigneeIds: ["U"] }),
  },
  {
    expected: { "2026-12-21": "U", "2026-12-23": "V" },
    name: "single assignee with an override on one date",
    overrides: { "2026-12-23": "V" },
    rotation: null,
    task: task({ assigneeIds: ["U"] }),
  },
  {
    expected: { "2026-12-21": null, "2026-12-23": null },
    name: "two assignees have no owner",
    overrides: {},
    rotation: null,
    task: task({ assigneeIds: ["U", "V"] }),
  },
  {
    expected: { "2026-12-21": null },
    name: "no assignee has no owner",
    overrides: {},
    rotation: null,
    task: task({ assigneeIds: [] }),
  },
  {
    expected: { "2026-12-21": "U", "2026-12-23": "U" },
    // TIMES_PER_WEEK never reads an override (FR 3).
    name: "TIMES_PER_WEEK ignores overrides",
    overrides: { "2026-12-23": "V" },
    rotation: null,
    task: task({
      assigneeIds: ["U"],
      frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 3 },
    }),
  },
];
