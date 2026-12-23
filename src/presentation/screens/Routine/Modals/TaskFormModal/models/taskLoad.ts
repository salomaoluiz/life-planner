import {
  RoutineAssignmentMode,
  RoutineBalance,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";
import {
  routineTaskWeekPoints,
  routineWeekRangeOf,
} from "@domain/services/routine/routineLoad";
import { mondayOf } from "@domain/services/routine/routineSchedule";

export interface TaskLoad {
  // How many times the task is due this week (0 for a monthly or rarer task outside the week).
  count: number;
  // The assignee's planned load this week with this task, and the family average with it (single assignee only).
  mine: null | { assigneeId: string; mean: number; points: number };
  // Who the task stays with: one or more people, a rotation or any member.
  mode: "ANY" | "ASSIGNEES" | "ROTATION";
  // Monthly, yearly and one-time tasks show "N pts in the month" (weight x 1).
  perMonth: boolean;
  points: number;
}

export interface TaskLoadInput {
  assigneeIds: string[];
  assignMode: RoutineAssignmentMode;
  balance?: RoutineBalance;
  endDate: null | string;
  // The task being edited: its stored points leave the week before the new ones are added.
  existingTaskId?: string;
  frequency: TaskFrequency;
  startDate: string;
  today: string;
  weight: number;
}

// Spec 176 FR 11 and plan decision 10: the live "Task load" box. The week is the viewer's current one.
export function toTaskLoad(input: TaskLoadInput): TaskLoad {
  const week = routineWeekRangeOf(mondayOf(input.today));
  const { frequency } = input;
  const rarer =
    frequency.kind === "ONCE" ||
    (frequency.kind === "INTERVAL" &&
      (frequency.unit === "MONTH" || frequency.unit === "YEAR"));
  const { occurrences, points } = routineTaskWeekPoints({
    task: {
      endDate: input.endDate,
      frequency,
      startDate: input.startDate,
      weight: input.weight,
    },
    week,
  });
  const rotating = input.assignMode === "ROTATION";
  const owned = input.assigneeIds.length > 0;
  let mode: TaskLoad["mode"] = owned ? "ASSIGNEES" : "ANY";

  if (rotating) {
    mode = "ROTATION";
  }

  return {
    count: rarer ? 1 : occurrences,
    mine:
      rotating || input.assigneeIds.length !== 1
        ? null
        : mineOf(input, rarer ? 0 : points),
    mode,
    perMonth: rarer,
    points: rarer ? input.weight : points,
  };
}

function mineOf(input: TaskLoadInput, points: number): TaskLoad["mine"] {
  const { balance } = input;
  const assigneeId = input.assigneeIds[0];

  if (!balance || balance.members.length === 0) {
    return null;
  }

  function stored(member: RoutineBalance["members"][number]) {
    return member.tasks
      .filter((task) => task.taskId === input.existingTaskId)
      .reduce((sum, task) => sum + task.points, 0);
  }
  const members = balance.members.map((member) => ({
    id: member.userId,
    planned:
      member.planned -
      stored(member) +
      (member.userId === assigneeId ? points : 0),
  }));
  const mine = members.find((member) => member.id === assigneeId);

  if (!mine) {
    return null;
  }

  const total = members.reduce((sum, member) => sum + member.planned, 0);

  return { assigneeId, mean: total / members.length, points: mine.planned };
}
