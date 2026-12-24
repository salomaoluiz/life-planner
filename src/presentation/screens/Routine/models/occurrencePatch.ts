import {
  RoutineDay,
  RoutineOccurrence,
  RoutineTaskMark,
} from "@domain/entities/routine/RoutineEntities";
import {
  RoutineClock,
  routineEffectiveState,
} from "@domain/services/routine/routineOccurrence";

export interface OccurrenceTarget {
  dueDate: string;
  taskId: string;
}

// Spec 174 FR 28: the optimistic change of a cached day. The occurrence is patched in every list it appears in (a
// two-assignee task is one occurrence, so one patch), the week counters of the task follow and the summary is
// recounted. Undoing a week-goal row puts the task back in the pending list of the day. The next read from the API
// replaces all of it.
export function applyMarkToDay(
  day: RoutineDay,
  target: OccurrenceTarget,
  mark: null | RoutineTaskMark,
  clock: RoutineClock,
): RoutineDay {
  const current = [...day.items, ...day.weekGoals, ...day.previous].find(
    (item) => isTarget(item, target),
  );
  const delta =
    current?.week === null || !current
      ? 0
      : doneValue(mark) - doneValue(current.mark);

  function patch(item: RoutineOccurrence): RoutineOccurrence {
    const week =
      item.taskId === target.taskId && item.week
        ? {
            ...item.week,
            done: Math.max(
              0,
              Math.min(item.week.target, item.week.done + delta),
            ),
          }
        : item.week;

    if (!isTarget(item, target)) {
      return { ...item, week };
    }

    const next = { ...item, mark, week };

    return { ...next, state: routineEffectiveState(next, clock) };
  }

  const wasGoal = day.weekGoals.some((item) => isTarget(item, target));
  const items = day.items.map(patch);
  const weekGoals =
    mark === null && wasGoal
      ? day.weekGoals.filter((item) => !isTarget(item, target))
      : day.weekGoals.map(patch);

  if (mark === null && wasGoal) {
    const goal = day.weekGoals.find((item) => isTarget(item, target));

    if (goal && !items.some((item) => item.taskId === goal.taskId)) {
      const back = patch({ ...goal, dueDate: day.date, mark: null });

      items.push({ ...back, state: routineEffectiveState(back, clock) });
    }
  }

  const skipped = items.filter((item) => item.mark?.status === "SKIPPED");

  return {
    ...day,
    items,
    previous: day.previous.map(patch),
    summary: {
      done: items.filter((item) => item.mark?.status === "DONE").length,
      due: items.length - skipped.length,
      incomingRequests: day.summary.incomingRequests,
      skipped: skipped.length,
    },
    upcoming: day.upcoming.map(patch),
    weekGoals,
  };
}

function doneValue(mark: null | RoutineTaskMark): number {
  return mark?.status === "DONE" ? 1 : 0;
}

function isTarget(item: RoutineOccurrence, target: OccurrenceTarget): boolean {
  return item.taskId === target.taskId && item.dueDate === target.dueDate;
}
