import {
  MaintenanceItem,
  MaintenanceLastDone,
  MaintenanceNext,
  MaintenanceOwner,
  MaintenanceRoutine,
  MaintenanceSectionKey,
  RoutineMaintenance,
} from "@domain/entities/routine/RoutineMaintenanceEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import RoutineRoomModel from "./RoutineRoomModel";
import RoutineStockModel from "./RoutineStockModel";
import RoutineTaskModel from "./RoutineTaskModel";

type Json = Record<string, unknown>;

const SECTIONS: MaintenanceSectionKey[] = ["overdue", "soon", "later"];

// Spec 185 section 7: the maintenance list. Sections and counts are the API's; a missing section is empty.
class RoutineMaintenanceModel {
  static toItem(data: Json): MaintenanceItem {
    return {
      frequency: RoutineTaskModel.toFrequency(data.frequency),
      lastDone: RoutineMaintenanceModel.toLastDone(data.lastDone),
      lastDoneBefore: text(data.lastDoneBefore),
      maintenance: RoutineTaskModel.toMaintenance(data.maintenance),
      name: String(data.name ?? ""),
      next: RoutineMaintenanceModel.toNext(data.next),
      ownerId: String(data.ownerId ?? ""),
      ownerType: String(data.ownerType) as OwnerType,
      readOnly: data.readOnly === true,
      roomId: text(data.roomId),
      routineId: String(data.routineId),
      scheduleMode: RoutineTaskModel.toScheduleMode(data.scheduleMode),
      stockItems: RoutineStockModel.toLinksLite(data.stockItems),
      stockMode: RoutineStockModel.toMode(data.stockMode),
      taskId: String(data.taskId),
    };
  }

  static toLastDone(data: unknown): MaintenanceLastDone | null {
    const value = (data ?? null) as Json | null;

    if (value === null || typeof value.doneOn !== "string") {
      return null;
    }

    return {
      daysAgo: Number(value.daysAgo ?? 0),
      doneById: text(value.doneById),
      doneByName: text(value.doneByName),
      doneOn: value.doneOn,
      note: text(value.note),
    };
  }

  static toMaintenance(data: Json): RoutineMaintenance {
    const sections = (data.sections ?? {}) as Json;
    const counts = (data.counts ?? {}) as Json;
    const items = Object.fromEntries(
      SECTIONS.map((key) => [
        key,
        ((sections[key] as Json[]) ?? []).map((item) =>
          RoutineMaintenanceModel.toItem(item),
        ),
      ]),
    ) as RoutineMaintenance["sections"];

    return {
      counts: Object.fromEntries(
        SECTIONS.map((key) => [key, Number(counts[key] ?? items[key].length)]),
      ) as RoutineMaintenance["counts"],
      owners: ((data.owners as Json[]) ?? []).map((owner) =>
        RoutineMaintenanceModel.toOwner(owner),
      ),
      rooms: RoutineRoomModel.toRefs(data.rooms),
      routines: ((data.routines as Json[]) ?? []).map((routine) =>
        RoutineMaintenanceModel.toRoutine(routine),
      ),
      sections: items,
      today: String(data.today ?? ""),
    };
  }

  static toNext(data: unknown): MaintenanceNext | null {
    const value = (data ?? null) as Json | null;

    if (value === null || typeof value.dueDate !== "string") {
      return null;
    }

    return {
      ...(typeof value.daysOverdue === "number"
        ? { daysOverdue: value.daysOverdue }
        : {}),
      ...(typeof value.daysUntil === "number"
        ? { daysUntil: value.daysUntil }
        : {}),
      dueDate: value.dueDate,
      state: value.state === "OVERDUE" ? "OVERDUE" : "PENDING",
    };
  }

  static toOwner(data: Json): MaintenanceOwner {
    return {
      id: String(data.id ?? ""),
      name: typeof data.name === "string" ? data.name : "",
      readOnly: data.readOnly === true,
      type: String(data.type) as OwnerType,
    };
  }

  static toRoutine(data: Json): MaintenanceRoutine {
    return {
      color: String(data.color ?? ""),
      icon: String(data.icon ?? ""),
      id: String(data.id),
      name: String(data.name ?? ""),
    };
  }
}

function text(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default RoutineMaintenanceModel;
