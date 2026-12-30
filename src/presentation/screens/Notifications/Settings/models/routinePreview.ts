import {
  NotificationType,
  ROUTINE_TYPES_NEW_UNTIL,
} from "@domain/entities/notification/NotificationEntity";
import { RoutineNoticesToday } from "@domain/entities/routine/RoutineEntities";

export interface PreviewRow {
  kind: "LATE" | "REMINDER" | "REMINDER_GROUP" | "SUMMARY";
  time: string;
  title: string;
}

// Spec 180 decision 17: the "New" chip of the three new types shows until the constant day.
export function isRoutineTypeNew(type: NotificationType, today: string) {
  return type !== "ROUTINE_SWAP" && today <= ROUTINE_TYPES_NEW_UNTIL;
}

// Spec 180 FR 21: the rows of "You would receive today" follow the CURRENT switches (the read assumes the three types
// on), so toggling a type is instant; the order is the API's (time, then reminder, late, summary).
export function previewRows(
  items: RoutineNoticesToday["items"],
  types: Partial<Record<NotificationType, boolean>>,
): PreviewRow[] {
  return items
    .filter((item) => types[item.type] !== false)
    .map((item) => ({
      kind:
        item.kind === "REMINDER" && item.count > 1
          ? "REMINDER_GROUP"
          : item.kind,
      time: item.time,
      title: item.title,
    }));
}
