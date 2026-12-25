import { TaskFrequency } from "@domain/entities/routine/RoutineEntities";
import { RoutineStockUnit } from "@domain/entities/routine/RoutineStockEntities";

// `GET /stock/items/:id/movements`: the routine behind a `ROUTINE` movement; `deleted` = the task or mark is gone.
export type StockMovementRoutine =
  | {
      deleted: false;
      doneByName: null | string;
      dueDate: string;
      routineId: string;
      taskId: string;
      taskName: string;
    }
  | { deleted: true };

// `GET /stock/items/:id/owner-change-preview`: the links an owner change would remove.
export interface StockRoutineLinkRemoved {
  taskId: string;
  taskName: string;
}

// Spec 186: what the stock side shows of the routine tasks that take an item out of the stock.
// `GET /stock/items/:id`: a task that takes the item out (the "Used in routines" card).
export interface StockRoutineTask {
  frequency: TaskFrequency;
  quantity: number;
  routineColor: string;
  routineId: string;
  routineName: string;
  taskId: string;
  taskName: string;
  unit: RoutineStockUnit;
}
