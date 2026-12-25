import {
  MaintenanceItem,
  MaintenanceSectionKey,
  RoutineMaintenance,
} from "@domain/entities/routine/RoutineMaintenanceEntities";
import {
  RoutineStockLinkLite,
  RoutineStockMode,
} from "@domain/entities/routine/RoutineStockEntities";
import { NO_ROOM_KEY } from "@domain/services/routine/groupRoutineDay";
import { NO_ROOM_COLOR } from "@domain/services/routine/roomTint";
import { Translate } from "@screens/Routine/models/routineSummary";

import {
  lastCompactText,
  lastText,
  MaintenanceTextContext,
  MaintenanceTone,
  metaText,
  nextCompactText,
  nextText,
  sectionCount,
  sectionLabel,
  sectionTitle,
} from "./maintenanceText";

export const ALL_ROOMS = "ALL";

export interface MaintenanceRoomUI {
  dot: null | string;
  icon: string;
  name: string;
}

export interface MaintenanceRowUI {
  // The open date a mark or a skip is written for; null when the series ended.
  dueDate: null | string;
  key: string;
  last: { sub?: string; value: string };
  lastCompact: string;
  meta: string;
  metaCompact: string;
  name: string;
  next: { sub?: string; tone: MaintenanceTone; value: string };
  nextCompact: { tone: MaintenanceTone; value: string };
  ownerId: string;
  ownerType: MaintenanceItem["ownerType"];
  readOnly: boolean;
  room: MaintenanceRoomUI;
  routineId: string;
  // Spec 186: the items the task takes out of the stock and how (the chips under the name).
  stockItems: RoutineStockLinkLite[];
  stockMode: RoutineStockMode;
  taskId: string;
}

export interface MaintenanceSectionUI {
  count: string;
  danger: boolean;
  key: MaintenanceSectionKey;
  label: string;
  rows: MaintenanceRowUI[];
  title: string;
}

export interface MaintenanceUIContext {
  languageTag: string;
  maintenance: RoutineMaintenance;
  // `ALL`, `NONE` or a room id (the chips of the screen).
  roomFilter: string;
  t: Translate;
}

const SECTION_KEYS: MaintenanceSectionKey[] = ["overdue", "soon", "later"];

// The rooms of the chips: "All rooms", the rooms in use and "No room" (only when a task has none).
export function roomChipsOf(maintenance: RoutineMaintenance, t: Translate) {
  const hasNone = SECTION_KEYS.some((key) =>
    maintenance.sections[key].some((item) => item.roomId === null),
  );

  return [
    {
      dot: null,
      id: ALL_ROOMS,
      label: t("routines.maintenance.roomsAll"),
    },
    ...maintenance.rooms.map((room) => ({
      dot: room.color,
      id: room.id,
      label: room.name,
    })),
    ...(hasNone
      ? [
          {
            dot: NO_ROOM_COLOR,
            id: NO_ROOM_KEY,
            label: t("routines.maintenance.noRoom"),
          },
        ]
      : []),
  ];
}

// Spec 185 FR 20-23: the sections of the maintenance list for the chosen room. The room filter is applied here (the read
// carries every task of the owner), so the room chips never vanish when one is chosen.
export function toMaintenanceSections(
  ctx: MaintenanceUIContext,
): MaintenanceSectionUI[] {
  const { maintenance, t } = ctx;
  function textContext(item: MaintenanceItem): MaintenanceTextContext {
    return {
      languageTag: ctx.languageTag,
      routineName:
        maintenance.routines.find((routine) => routine.id === item.routineId)
          ?.name ?? "",
      t,
      today: maintenance.today,
    };
  }

  return SECTION_KEYS.map((key) => {
    const rows = maintenance.sections[key]
      .filter((item) => keepsRoom(item, ctx.roomFilter))
      .map((item) => toRow(item, textContext(item), ctx));

    return {
      count: sectionCount(rows.length, t),
      danger: key === "overdue",
      key,
      label: sectionLabel(key, rows.length, t),
      rows,
      title: sectionTitle(key, t),
    };
  }).filter((section) => section.rows.length > 0);
}

export function totalOf(maintenance: RoutineMaintenance): number {
  return SECTION_KEYS.reduce(
    (sum, key) => sum + maintenance.sections[key].length,
    0,
  );
}

function keepsRoom(item: MaintenanceItem, roomFilter: string): boolean {
  if (roomFilter === ALL_ROOMS) {
    return true;
  }

  return roomFilter === NO_ROOM_KEY
    ? item.roomId === null
    : item.roomId === roomFilter;
}

function metaFrequency(
  item: MaintenanceItem,
  text: MaintenanceTextContext,
): string {
  return metaText(item, text).split(" · ")[0];
}

function toRow(
  item: MaintenanceItem,
  text: MaintenanceTextContext,
  ctx: MaintenanceUIContext,
): MaintenanceRowUI {
  const found = ctx.maintenance.rooms.find((room) => room.id === item.roomId);
  const room: MaintenanceRoomUI = found
    ? { dot: found.color, icon: found.icon, name: found.name }
    : {
        dot: null,
        icon: "wrench",
        name: ctx.t("routines.maintenance.noRoom"),
      };

  return {
    dueDate: item.next?.dueDate ?? null,
    key: item.taskId,
    last: lastText(item, text),
    lastCompact: lastCompactText(item, text),
    meta: metaText(item, text),
    metaCompact: `${room.name} · ${metaFrequency(item, text)}`,
    name: item.name,
    next: nextText(item, text),
    nextCompact: nextCompactText(item, text),
    ownerId: item.ownerId,
    ownerType: item.ownerType,
    readOnly: item.readOnly,
    room,
    routineId: item.routineId,
    stockItems: item.stockItems,
    stockMode: item.stockMode,
    taskId: item.taskId,
  };
}
