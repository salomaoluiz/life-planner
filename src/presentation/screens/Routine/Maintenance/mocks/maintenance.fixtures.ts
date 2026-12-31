import {
  MaintenanceItem,
  RoutineMaintenance,
} from "@domain/entities/routine/RoutineMaintenanceEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export function maintenanceFixture(
  overrides: Partial<RoutineMaintenance> = {},
): RoutineMaintenance {
  const overdue = maintenanceItem();
  const soon = maintenanceItem({
    lastDone: {
      daysAgo: 9,
      doneById: "u-1",
      doneByName: "You",
      doneOn: "2026-12-15",
      note: null,
    },
    name: "Clean the drain",
    next: { daysUntil: 22, dueDate: "2027-01-15", state: "PENDING" },
    roomId: "room-2",
    scheduleMode: "CALENDAR",
    taskId: "t-2",
  });
  const later = maintenanceItem({
    frequency: { interval: 1, kind: "INTERVAL", unit: "YEAR" },
    lastDone: null,
    lastDoneBefore: "2026-12-01",
    name: "Pest control",
    next: { daysUntil: 117, dueDate: "2027-04-20", state: "PENDING" },
    roomId: null,
    taskId: "t-3",
  });

  return {
    counts: { later: 1, overdue: 1, soon: 1 },
    owners: [
      {
        id: "f-1",
        name: "Family One",
        readOnly: false,
        type: OwnerType.FAMILY,
      },
    ],
    rooms: [
      {
        color: "violet",
        icon: "sofa",
        id: "room-1",
        name: "Living room",
        position: 2,
      },
      {
        color: "teal",
        icon: "shower",
        id: "room-2",
        name: "Bathroom",
        position: 1,
      },
    ],
    routines: [{ color: "green", icon: "home", id: "r-1", name: "Home" }],
    sections: { later: [later], overdue: [overdue], soon: [soon] },
    today: "2026-12-24",
    ...overrides,
  };
}

export function maintenanceItem(
  overrides: Partial<MaintenanceItem> = {},
): MaintenanceItem {
  return {
    frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
    lastDone: {
      daysAgo: 134,
      doneById: "u-2",
      doneByName: "Ana",
      doneOn: "2026-08-12",
      note: null,
    },
    lastDoneBefore: null,
    maintenance: { automatic: true, value: true },
    name: "Clean the AC filter",
    next: {
      daysOverdue: 42,
      dueDate: "2026-11-12",
      state: "OVERDUE",
    },
    ownerId: "f-1",
    ownerType: OwnerType.FAMILY,
    readOnly: false,
    roomId: "room-1",
    routineId: "r-1",
    scheduleMode: "FROM_LAST_DONE",
    stockItems: [],
    stockMode: "AUTO",
    taskId: "t-1",
    ...overrides,
  };
}
