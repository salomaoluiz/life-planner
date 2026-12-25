import { ROUTINE_MARK_WINDOW_DAYS } from "@domain/entities/routine/RoutineEntities";

import { addDays } from "./routineSchedule";

export type RoutineTaskLink =
  | { params: { date: string; task: string }; path: "/routines/today" }
  | { path: `/routines/detail/${string}` };

export interface RoutineTaskLinkInput {
  dueDate: string;
  routineId: string;
  taskId: string;
  today: string;
}

// Spec 186 FR 22: "Open task" from the stock history. A due date inside the Today day navigation window (the same 7 days
// back and ahead as `useTodayViewModel`) opens that day with the task in focus; an older one opens the routine detail.
export function routineTaskLink(input: RoutineTaskLinkInput): RoutineTaskLink {
  const { dueDate, routineId, taskId, today } = input;
  const inside =
    dueDate >= addDays(today, -ROUTINE_MARK_WINDOW_DAYS) &&
    dueDate <= addDays(today, ROUTINE_MARK_WINDOW_DAYS);

  return inside
    ? { params: { date: dueDate, task: taskId }, path: "/routines/today" }
    : { path: `/routines/detail/${routineId}` };
}
