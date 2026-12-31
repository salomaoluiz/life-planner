import RoutineStockModel, {
  list,
  toQuantity,
} from "@data/models/routine/RoutineStockModel";
import RoutineTaskModel from "@data/models/routine/RoutineTaskModel";
import {
  StockMovementRoutine,
  StockRoutineLinkRemoved,
  StockRoutineTask,
} from "@domain/entities/stock/StockRoutineEntities";

type Json = Record<string, unknown>;

// Spec 186 section 7: what the stock reads carry about the routines (an older API sends none: nothing is shown).
class StockRoutineModel {
  // `GET /stock/items/:id/owner-change-preview`.
  static toLinksRemoved(data: unknown): StockRoutineLinkRemoved[] {
    return list(data).map((row) => ({
      taskId: String(row.taskId ?? ""),
      taskName: String(row.taskName ?? ""),
    }));
  }

  // `GET /stock/items/:id/movements`: absent on a movement that is not a routine one.
  static toMovementRoutine(data: unknown): StockMovementRoutine | undefined {
    const value = (data ?? null) as Json | null;

    if (value === null || typeof value !== "object") {
      return undefined;
    }

    if (value.deleted === true) {
      return { deleted: true };
    }

    if (typeof value.taskId !== "string") {
      return undefined;
    }

    return {
      deleted: false,
      doneByName:
        typeof value.doneByName === "string" ? value.doneByName : null,
      dueDate: String(value.dueDate ?? ""),
      routineId: String(value.routineId ?? ""),
      taskId: value.taskId,
      taskName: String(value.taskName ?? ""),
    };
  }

  // `GET /stock/items/:id`: the "Used in routines" card.
  static toRoutineTasks(data: unknown): StockRoutineTask[] {
    return list(data).map((row) => ({
      frequency: RoutineTaskModel.toFrequency(row.frequency),
      quantity: toQuantity(row.quantity),
      routineColor: String(row.routineColor ?? ""),
      routineId: String(row.routineId ?? ""),
      routineName: String(row.routineName ?? ""),
      taskId: String(row.taskId ?? ""),
      taskName: String(row.taskName ?? ""),
      unit: RoutineStockModel.toUnit(row.unit),
    }));
  }
}

export default StockRoutineModel;
