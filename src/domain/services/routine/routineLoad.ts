import {
  RoutineAssignmentMode,
  RoutineBalancePhase,
  RoutineRotation,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";

import { routineRotationTurn } from "./routineRotation";
import { addDays, dueDatesBetween, weekTarget } from "./routineSchedule";

// Spec 176 FR 4-8: pure mirror of the API `RoutineLoad` (same fixtures). Loads are computed on read; the week is
// Monday to Sunday.
export interface LoadTask {
  assigneeIds: string[];
  assignmentMode: RoutineAssignmentMode;
  endDate: null | string;
  frequency: TaskFrequency;
  id: string;
  name: string;
  rotation: null | RoutineRotation;
  routineId: string;
  routineName: string;
  startDate: string;
  weight: number;
}

export interface MemberLoad {
  planned: number;
  tasks: MemberTaskLoad[];
}

export interface MemberTaskLoad {
  name: string;
  occurrences: number;
  points: number;
  routineId: string;
  routineName: string;
  taskId: string;
  via: "ASSIGNEE" | "ROTATION";
  weight: number;
}

export interface RoutineSuggestionDraft {
  fromUserId: string;
  occurrences: number;
  points: number;
  routineName: string;
  spreadAfter: number;
  spreadBefore: number;
  taskId: string;
  taskName: string;
  toUserId: string;
  weight: number;
}

export interface UnassignedLoad {
  planned: number;
  tasks: UnassignedTaskLoad[];
}

export interface UnassignedTaskLoad {
  assigneeIds: string[];
  name: string;
  occurrences: number;
  points: number;
  routineName: string;
  taskId: string;
  weight: number;
}

export interface WeekRange {
  from: string;
  to: string;
}

const MIN_TOLERANCE = 2;
const TOLERANCE_RATIO = 0.2;
const DEFAULT_SUGGESTIONS = 3;

// `balanced` when the spread is within max(2, 20% of the mean); fewer than 2 members are always balanced.
export function routineBalance(planned: number[]): {
  balanced: boolean;
  mean: number;
  spread: number;
  tolerance: number;
} {
  const mean =
    planned.length === 0
      ? 0
      : planned.reduce((sum, value) => sum + value, 0) / planned.length;
  const tolerance = Math.max(MIN_TOLERANCE, TOLERANCE_RATIO * mean);

  if (planned.length < 2) {
    return { balanced: true, mean, spread: 0, tolerance };
  }

  const spread = spreadOf(planned);

  return { balanced: spread <= tolerance, mean, spread, tolerance };
}

// The planned load of every member (all present, zero when empty) plus the tasks nobody owns alone.
export function routineLoadsForWeek(input: {
  memberIds: string[];
  tasks: LoadTask[];
  week: WeekRange;
}): { members: Record<string, MemberLoad>; unassigned: UnassignedLoad } {
  const { memberIds, tasks, week } = input;
  const members: Record<string, MemberLoad> = {};
  const unassigned: UnassignedLoad = { planned: 0, tasks: [] };

  for (const id of memberIds) {
    members[id] = { planned: 0, tasks: [] };
  }

  for (const task of tasks) {
    if (task.assignmentMode === "ROTATION" && task.rotation !== null) {
      for (const [userId, occurrences] of rotationShares(
        task,
        task.rotation,
        week,
      )) {
        credit(members, { occurrences, task, userId, via: "ROTATION" });
      }

      continue;
    }

    const occurrences = weekOccurrences(task, week);

    if (occurrences === 0) {
      continue;
    }

    const [owner] = task.assigneeIds;

    if (task.assigneeIds.length === 1 && members[owner] !== undefined) {
      credit(members, { occurrences, task, userId: owner, via: "ASSIGNEE" });
      continue;
    }

    const points = task.weight * occurrences;

    unassigned.planned += points;
    unassigned.tasks.push({
      assigneeIds: task.assigneeIds,
      name: task.name,
      occurrences,
      points,
      routineName: task.routineName,
      taskId: task.id,
      weight: task.weight,
    });
  }

  return { members, unassigned };
}

// Up to `limit` moves of a single-assignee task to a lighter member that shrink the spread (best target per task).
export function routineSuggestMoves(input: {
  limit?: number;
  loads: Record<string, MemberLoad>;
  memberIds: string[];
  week: WeekRange;
}): RoutineSuggestionDraft[] {
  const { limit = DEFAULT_SUGGESTIONS, loads, memberIds } = input;
  const planned = memberIds.map((id) => loads[id]?.planned ?? 0);

  if (memberIds.length < 2 || routineBalance(planned).balanced) {
    return [];
  }

  const spreadBefore = spreadOf(planned);
  const moves: RoutineSuggestionDraft[] = [];

  memberIds.forEach((fromUserId, fromIndex) => {
    for (const entry of loads[fromUserId]?.tasks ?? []) {
      if (entry.via !== "ASSIGNEE") {
        continue;
      }

      const target = bestTarget(planned, fromIndex, entry.points);

      if (target !== null && target.spread < spreadBefore) {
        moves.push({
          fromUserId,
          occurrences: entry.occurrences,
          points: entry.points,
          routineName: entry.routineName,
          spreadAfter: target.spread,
          spreadBefore,
          taskId: entry.taskId,
          taskName: entry.name,
          toUserId: memberIds[target.index],
          weight: entry.weight,
        });
      }
    }
  });

  return moves
    .sort(
      (a, b) =>
        a.spreadAfter - b.spreadAfter ||
        b.weight - a.weight ||
        a.taskName.localeCompare(b.taskName),
    )
    .slice(0, limit);
}

// The form preview: how many times the task is due in the week and the points it adds (weight x occurrences).
export function routineTaskWeekPoints(input: {
  task: Pick<LoadTask, "endDate" | "frequency" | "startDate" | "weight">;
  week: WeekRange;
}): { occurrences: number; points: number } {
  const occurrences = weekOccurrences(input.task, input.week);

  return { occurrences, points: input.task.weight * occurrences };
}

export function routineWeekPhase(
  week: WeekRange,
  today: string,
): RoutineBalancePhase {
  if (week.to < today) {
    return "PAST";
  }

  return week.from > today ? "FUTURE" : "CURRENT";
}

export function routineWeekRangeOf(monday: string): WeekRange {
  return { from: monday, to: addDays(monday, 6) };
}

// The target that leaves the lowest spread after the move; ties go to the lower planned load, then the list order.
function bestTarget(
  planned: number[],
  fromIndex: number,
  points: number,
): null | { index: number; spread: number } {
  let best: null | { index: number; spread: number } = null;

  for (let toIndex = 0; toIndex < planned.length; toIndex += 1) {
    if (toIndex === fromIndex) {
      continue;
    }

    const after = planned.map((value, index) => {
      if (index === fromIndex) {
        return value - points;
      }

      return index === toIndex ? value + points : value;
    });
    const spread = spreadOf(after);

    if (
      best === null ||
      spread < best.spread ||
      (spread === best.spread && planned[toIndex] < planned[best.index])
    ) {
      best = { index: toIndex, spread };
    }
  }

  return best;
}

function credit(
  members: Record<string, MemberLoad>,
  entry: {
    occurrences: number;
    task: LoadTask;
    userId: string;
    via: "ASSIGNEE" | "ROTATION";
  },
): void {
  const { occurrences, task, userId, via } = entry;
  const load = members[userId];

  if (load === undefined || occurrences <= 0) {
    return;
  }

  const points = task.weight * occurrences;

  load.planned += points;
  load.tasks.push({
    name: task.name,
    occurrences,
    points,
    routineId: task.routineId,
    routineName: task.routineName,
    taskId: task.id,
    via,
    weight: task.weight,
  });
}

// A task with no due dates (TIMES_PER_WEEK) counts when its window overlaps the week.
function overlapsWeek(
  task: Pick<LoadTask, "endDate" | "startDate">,
  week: WeekRange,
): boolean {
  return (
    task.startDate <= week.to &&
    (task.endDate === null || task.endDate >= week.from)
  );
}

// Occurrences per member of a task in the week: the whole target to the week's turn (TIMES_PER_WEEK) or one per due date.
function rotationShares(
  task: LoadTask,
  rotation: RoutineRotation,
  week: WeekRange,
): Map<string, number> {
  const shares = new Map<string, number>();
  const target = weekTarget(task);

  if (target !== null) {
    if (overlapsWeek(task, week)) {
      const day = task.startDate > week.from ? task.startDate : week.from;
      const user = routineRotationTurn(task, rotation, day);

      if (user !== null) {
        shares.set(user, target);
      }
    }

    return shares;
  }

  for (const date of dueDatesBetween(task, week.from, week.to)) {
    const user = routineRotationTurn(task, rotation, date);

    if (user !== null) {
      shares.set(user, (shares.get(user) ?? 0) + 1);
    }
  }

  return shares;
}

function spreadOf(values: number[]): number {
  return values.length === 0 ? 0 : Math.max(...values) - Math.min(...values);
}

// How many times the task is due in the week (a TIMES_PER_WEEK task counts its target once).
function weekOccurrences(
  task: Pick<LoadTask, "endDate" | "frequency" | "startDate">,
  week: WeekRange,
): number {
  const target = weekTarget(task);

  if (target !== null) {
    return overlapsWeek(task, week) ? target : 0;
  }

  return dueDatesBetween(task, week.from, week.to).length;
}
