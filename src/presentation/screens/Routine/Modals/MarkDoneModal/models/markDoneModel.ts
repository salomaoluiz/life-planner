import {
  ROUTINE_MARK_NOTE_MAX,
  RoutineTask,
  SetMarkInput,
} from "@domain/entities/routine/RoutineEntities";
import { nextAfterDone } from "@domain/services/routine/routineFloatingSchedule";
import {
  addDays,
  nextDueAfter,
} from "@domain/services/routine/routineSchedule";

// How many days back "Done on" reaches (the API refuses an older day with `DONE_ON_INVALID`).
export const MARK_DONE_DAYS_BACK = 7;

export interface DoneOnRange {
  max: string;
  min: string;
}

// Spec 185 FR 12: only a task that counts from the last time done can be marked on another day than its own.
export function canEditDoneOn(task: RoutineTask | undefined): boolean {
  return task?.scheduleMode === "FROM_LAST_DONE";
}

// `[today - 7, today]`; the API narrows the start to the day of the mark before it (and answers `DONE_ON_INVALID`).
export function doneOnRange(today: string): DoneOnRange {
  return { max: today, min: addDays(today, -MARK_DONE_DAYS_BACK) };
}

export function isDoneOnValid(doneOn: string, today: string): boolean {
  const range = doneOnRange(today);

  return doneOn >= range.min && doneOn <= range.max;
}

export function isNoteValid(note: string): boolean {
  return note.trim().length <= ROUTINE_MARK_NOTE_MAX;
}

// What the dialog says the next time will be: a task that counts from the last time done opens one interval after the day it is
// done; a calendar task keeps its calendar (the first due day after the one being marked).
export function nextTime(
  task: RoutineTask,
  doneOn: string,
  dueDate: string,
): null | string {
  if (canEditDoneOn(task)) {
    return nextAfterDone(task.frequency, doneOn);
  }

  return nextDueAfter(task, dueDate);
}

// The body of the mark: the day only when the task counts from the last time done, the note trimmed (empty = none), the
// person only for a family routine.
export function toMarkInput(input: {
  doneById?: string;
  doneOn: string;
  editableDoneOn: boolean;
  note: string;
}): SetMarkInput {
  const note = input.note.trim();

  return {
    ...(input.doneById ? { doneById: input.doneById } : {}),
    ...(input.editableDoneOn ? { doneOn: input.doneOn } : {}),
    ...(note === "" ? {} : { note }),
    status: "DONE",
  };
}
