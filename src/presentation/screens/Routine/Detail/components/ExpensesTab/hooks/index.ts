import { RoutineTask } from "@domain/entities/routine/RoutineEntities";

import type { ExpensesVM } from "./useExpensesViewModel";

export type { ExpensesVM } from "./useExpensesViewModel";
export { default as useExpensesViewModel } from "./useExpensesViewModel";

// What the two views of the tab receive: the view model plus what the detail hands down (the tasks of the routine for the
// change-task dialog and the "Link expenses" action, which opens the modal).
export interface ExpensesTabVM extends ExpensesVM {
  onLink: () => void;
  tasks: Pick<RoutineTask, "archivedAt" | "id" | "name">[];
}
