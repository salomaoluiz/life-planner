import {
  RoutineAssignmentMode,
  RoutineRotation,
} from "@domain/entities/routine/RoutineEntities";

import { routineRotationTurn } from "./routineRotation";
import { ScheduledTask } from "./routineSchedule";

// Spec 177 FR 1: pure mirror of the API `OccurrenceOwner` (same fixtures). The owner of an occurrence is the per-date
// override, else the rotation turn (ROTATION tasks), else the single assignee; several or no assignee: nobody.
export interface OwnerTask extends ScheduledTask {
  assigneeIds: string[];
  assignmentMode: RoutineAssignmentMode;
  id: string;
}

// The owner without overrides.
export function routineComputedOwnerOn(
  task: OwnerTask,
  rotation: null | RoutineRotation,
  date: string,
): null | string {
  if (task.assignmentMode === "ROTATION") {
    return rotation === null ? null : routineRotationTurn(task, rotation, date);
  }

  return task.assigneeIds.length === 1 ? task.assigneeIds[0] : null;
}

// The key of an override map (task and due date).
export function routineOwnerKey(taskId: string, dueDate: string): string {
  return `${taskId}|${dueDate}`;
}

// A TIMES_PER_WEEK task has no fixed date, so it never reads an override (FR 3).
export function routineOwnerOn(
  task: OwnerTask,
  rotation: null | RoutineRotation,
  overrides: ReadonlyMap<string, { userId: string }>,
  date: string,
): null | string {
  if (task.frequency.kind !== "TIMES_PER_WEEK") {
    const override = overrides.get(routineOwnerKey(task.id, date));

    if (override) {
      return override.userId;
    }
  }

  return routineComputedOwnerOn(task, rotation, date);
}
