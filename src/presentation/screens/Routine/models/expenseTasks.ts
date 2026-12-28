import { RoutineTask } from "@domain/entities/routine/RoutineEntities";

// The value of "Routine only" in a task select (a task id is never this).
export const NO_TASK = "none";

// Spec 187: the active tasks of a routine as select options, "Routine only" first (the link modal and the change task dialog).
export function taskOptions(
  tasks: Pick<RoutineTask, "archivedAt" | "id" | "name">[],
  noneLabel: string,
): { label: string; value: string }[] {
  return [
    { label: noneLabel, value: NO_TASK },
    ...tasks
      .filter((task) => task.archivedAt === null)
      .map((task) => ({ label: task.name, value: task.id })),
  ];
}
