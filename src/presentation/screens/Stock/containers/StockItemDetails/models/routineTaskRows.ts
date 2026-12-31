import { StockRoutineTask } from "@domain/entities/stock/StockRoutineEntities";
import { routineQuantityLabel } from "@domain/services/routine/routineQuantityLabel";
import {
  routineFrequencySummary,
  Translate,
} from "@screens/Routine/models/routineSummary";

export interface RoutineTaskRowUI {
  dotColor: string;
  // "Give food · Mel's care"
  label: string;
  routineId: string;
  taskId: string;
  // "200 g · every day"
  trailing: string;
}

// The frequency kinds whose text needs the start date of the task (the stock read does not carry it): the row shows only the
// quantity for them.
const NEEDS_START_DATE = new Set(["MONTH", "ONCE", "YEAR"]);

// "A", "A and B", "A, B and C".
export function joinNames(names: string[], and: string): string {
  if (names.length <= 1) {
    return names.join("");
  }

  return `${names.slice(0, -1).join(", ")} ${and} ${names[names.length - 1]}`;
}

// Spec 186 FR 22: the rows of "Used in routines".
export function routineTaskRows(
  tasks: StockRoutineTask[],
  t: Translate,
  languageTag: string,
): RoutineTaskRowUI[] {
  return tasks.map((task) => {
    const quantity = routineQuantityLabel(
      task.quantity,
      task.unit,
      languageTag,
    );
    const kind =
      task.frequency.kind === "INTERVAL"
        ? task.frequency.unit
        : task.frequency.kind;
    const frequency = NEEDS_START_DATE.has(kind)
      ? ""
      : routineFrequencySummary(task.frequency, "2000-01-03", {
          languageTag,
          t,
        });

    return {
      dotColor: task.routineColor,
      label: t("stock.routines.row", {
        routine: task.routineName,
        task: task.taskName,
      }),
      routineId: task.routineId,
      taskId: task.taskId,
      trailing: frequency
        ? t("stock.routines.line", { frequency, quantity })
        : quantity,
    };
  });
}
