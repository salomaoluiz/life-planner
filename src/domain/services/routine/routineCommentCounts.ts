import { OccurrenceComments } from "@domain/entities/routine/RoutineCommentEntities";
import {
  RoutineDay,
  RoutineHistoryDay,
  RoutineOccurrence,
  RoutineOverdue,
  RoutineTaskHistory,
  RoutineWeek,
} from "@domain/entities/routine/RoutineEntities";

export interface CommentTarget {
  dueDate: string;
  taskId: string;
}

export type CountChange = (
  current: OccurrenceComments | undefined,
) => OccurrenceComments | undefined;

// Spec 190 FR 12: `delta` comments more (or fewer); zero removes the field. `unread` is the viewer's, so it only moves
// with a read (`markRead`), never with the viewer's own writes.
export function addComments(delta: number): CountChange {
  return (current) => {
    const count = Math.max(0, (current?.count ?? 0) + delta);

    return count === 0
      ? undefined
      : { count, unread: current?.unread ?? false };
  };
}

// Spec 190 FR 15: opening the conversation clears the highlight without touching the count.
export function clearUnread(
  current: OccurrenceComments | undefined,
): OccurrenceComments | undefined {
  return current ? { ...current, unread: false } : undefined;
}

export function commentsOnDay(
  day: RoutineDay,
  target: CommentTarget,
  change: CountChange,
): RoutineDay {
  return {
    ...day,
    items: patchList(day.items, target, change),
    previous: patchList(day.previous, target, change),
    upcoming: patchList(day.upcoming, target, change),
    weekGoals: patchList(day.weekGoals, target, change),
  };
}

export function commentsOnHistory(
  history: RoutineTaskHistory,
  target: CommentTarget,
  change: CountChange,
): RoutineTaskHistory {
  return {
    ...history,
    days: history.days.map((day: RoutineHistoryDay) =>
      day.date === target.dueDate ? apply(day, change) : day,
    ),
  };
}

export function commentsOnOverdue(
  overdue: RoutineOverdue,
  target: CommentTarget,
  change: CountChange,
): RoutineOverdue {
  return {
    ...overdue,
    missed: patchList(overdue.missed, target, change),
    overdue: patchList(overdue.overdue, target, change),
  };
}

export function commentsOnWeek(
  week: RoutineWeek,
  target: CommentTarget,
  change: CountChange,
): RoutineWeek {
  return { ...week, items: patchList(week.items, target, change) };
}

function apply<T extends { comments?: OccurrenceComments }>(
  item: T,
  change: CountChange,
): T {
  const next = change(item.comments);
  const rest = { ...item };

  delete rest.comments;

  return (next ? { ...rest, comments: next } : rest) as T;
}

function isTarget(item: RoutineOccurrence, target: CommentTarget): boolean {
  return item.taskId === target.taskId && item.dueDate === target.dueDate;
}

function patchList<T extends RoutineOccurrence>(
  list: T[],
  target: CommentTarget,
  change: CountChange,
): T[] {
  return list.map((item) =>
    isTarget(item, target) ? apply(item, change) : item,
  );
}
