import {
  RoutineMaintenanceChoice,
  RoutineScheduleMode,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineRoomRef } from "@domain/entities/routine/RoutineRoomEntities";
import {
  RoutineStockLinkLite,
  RoutineStockMode,
} from "@domain/entities/routine/RoutineStockEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export interface MaintenanceItem {
  frequency: TaskFrequency;
  // The latest DONE mark; `doneById` is null for a user that was deleted.
  lastDone: MaintenanceLastDone | null;
  // The date the owner typed for "before using the app".
  lastDoneBefore: null | string;
  maintenance: RoutineMaintenanceChoice;
  name: string;
  next: MaintenanceNext | null;
  ownerId: string;
  ownerType: OwnerType;
  readOnly: boolean;
  roomId: null | string;
  routineId: string;
  scheduleMode: RoutineScheduleMode;
  // Spec 186: the items the task takes out of the stock when done (the Mark done dialog asks for an `ASK` task).
  stockItems: RoutineStockLinkLite[];
  stockMode: RoutineStockMode;
  taskId: string;
}

export interface MaintenanceLastDone {
  daysAgo: number;
  doneById: null | string;
  doneByName: null | string;
  doneOn: string;
  note: null | string;
}

export interface MaintenanceNext {
  daysOverdue?: number;
  daysUntil?: number;
  dueDate: string;
  state: "OVERDUE" | "PENDING";
}

export interface MaintenanceOwner {
  id: string;
  name: string;
  readOnly: boolean;
  type: OwnerType;
}

export interface MaintenanceRoutine {
  color: string;
  icon: string;
  id: string;
  name: string;
}

// Spec 185 FR 20-23: the maintenance list (`GET /routines/maintenance`), sections computed by the API.
export type MaintenanceSectionKey = "later" | "overdue" | "soon";

export interface RoutineMaintenance {
  counts: Record<MaintenanceSectionKey, number>;
  // The owners of the list; the name is the family name ("" for a personal owner).
  owners: MaintenanceOwner[];
  rooms: RoutineRoomRef[];
  routines: MaintenanceRoutine[];
  sections: Record<MaintenanceSectionKey, MaintenanceItem[]>;
  today: string;
}
