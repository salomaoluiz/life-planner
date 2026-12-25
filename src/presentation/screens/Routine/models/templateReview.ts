import {
  TemplateTask,
  TemplateTaskInput,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  taskFormErrors,
  TaskFormState,
  toTaskFrequency,
  toTaskTime,
} from "@screens/Routine/Modals/TaskFormModal/models/taskFormMapping";

// Spec 184 FR 11: one row of the review, ticked by default; `adjusted` is the 173 form of the frequency and the time when
// the user opened "Adjust" and changed them.
export interface ReviewTask {
  adjusted: null | TaskFormState;
  id: number;
  on: boolean;
  task: TemplateTask;
}

export function canCreate(rows: ReviewTask[], name: string): boolean {
  return (
    name.trim().length > 0 &&
    tickedCount(rows) > 0 &&
    reviewErrors(rows).length === 0
  );
}

// The names of the rooms the ticked tasks need that the owner does not have yet (by the 173 name key), without repeats.
export function missingRooms(
  rows: ReviewTask[],
  existing: { name: string }[],
): string[] {
  const known = new Set(existing.map((room) => nameKey(room.name)));
  const missing = new Map<string, string>();

  rows
    .filter((row) => row.on && row.task.room)
    .forEach((row) => {
      const name = row.task.room?.name ?? "";
      const key = nameKey(name);

      if (!known.has(key) && !missing.has(key)) {
        missing.set(key, name);
      }
    });

  return [...missing.values()];
}

// The name key of the API (spec 173): trimmed, lower case and without accents. A template task whose key equals the key of an
// active task of the routine is not added (the server skips it too).
export function nameKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

// The rows (their index in the list) that are ticked and whose adjusted frequency or time the 173 validators refuse.
export function reviewErrors(rows: ReviewTask[]): number[] {
  return rows.flatMap((row, index) => {
    if (!row.on || !row.adjusted) {
      return [];
    }
    const errors = taskFormErrors({ ...row.adjusted, name: row.task.name });

    return errors.interval ||
      errors.time ||
      errors.times ||
      errors.weekdays ||
      errors.weeks
      ? [index]
      : [];
  });
}

// The body of the create / add request: only the ticked rows, in order; the weight goes only to a family owner (a personal
// task has none).
export function reviewPayload(
  rows: ReviewTask[],
  ownerType: OwnerType,
): TemplateTaskInput[] {
  return rows
    .filter((row) => row.on)
    .map((row) => ({
      frequency: row.adjusted
        ? toTaskFrequency(row.adjusted)
        : row.task.frequency,
      maintenance: row.task.maintenance,
      name: row.task.name,
      notes: row.task.notes,
      room: row.task.room?.name ?? null,
      scheduleMode: scheduleModeOf(row),
      time: row.adjusted ? toTaskTime(row.adjusted) : row.task.time,
      ...(ownerType === OwnerType.FAMILY ? { weight: row.task.weight } : {}),
    }));
}

export function reviewTasks(tasks: TemplateTask[]): ReviewTask[] {
  return tasks.map((task, id) => ({ adjusted: null, id, on: true, task }));
}

export function tickedCount(rows: ReviewTask[]): number {
  return rows.filter((row) => row.on).length;
}

// Spec 185 FR 25: a task keeps its room NAME, its mode and its maintenance choice; an adjusted frequency that the mode does not
// allow (a weekday list, a ONCE or weekly-goal task) goes back to the calendar.
function scheduleModeOf(row: ReviewTask) {
  const frequency = row.adjusted
    ? toTaskFrequency(row.adjusted)
    : row.task.frequency;
  const allowed =
    frequency.kind === "INTERVAL" &&
    !(frequency.unit === "WEEK" && frequency.weekdays.length > 0);

  return allowed ? row.task.scheduleMode : "CALENDAR";
}
