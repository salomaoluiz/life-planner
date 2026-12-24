import { DayCellLook } from "@components";
import { RoutineHistoryDay } from "@domain/entities/routine/RoutineEntities";
import { TranslationKeys } from "@presentation/i18n/types";

// The state names the day detail titles use (the cell look plus the off schedule day).
export type HistoryTitleKey =
  | "AHEAD"
  | "DONE"
  | "MISSED"
  | "OFF"
  | "OVERDUE"
  | "PLANNED"
  | "SKIPPED";

const CELL_KEYS: Partial<Record<DayCellLook, TranslationKeys>> = {
  ahead: "routines.history.day.cell.ahead",
  done: "routines.history.day.cell.done",
  missed: "routines.history.day.cell.missed",
  overdue: "routines.history.day.cell.overdue",
  planned: "routines.history.day.cell.planned",
  skipped: "routines.history.day.cell.skipped",
};

// Spec 182 FR 19: the look of one calendar day. No entry = not due (a plain disabled cell); an off schedule mark is a plain
// cell with a grey dot that stays tappable; a done mark made before its due date is "ahead".
export function lookOf(day: RoutineHistoryDay | undefined): DayCellLook {
  if (!day) {
    return "none";
  }

  if (day.kind === "OFF_SCHEDULE") {
    return "off";
  }

  const looks: Record<RoutineHistoryDay["state"], DayCellLook> = {
    DONE: day.daysEarly > 0 ? "ahead" : "done",
    MISSED: "missed",
    OVERDUE: "overdue",
    PENDING: "planned",
    SKIPPED: "skipped",
  };

  return looks[day.state];
}

// The short label under the day number of a regular cell (empty for a plain cell).
export function shortKeyOf(look: DayCellLook): null | TranslationKeys {
  return CELL_KEYS[look] ?? null;
}

export function titleKeyOf(look: DayCellLook): HistoryTitleKey {
  const keys: Record<DayCellLook, HistoryTitleKey> = {
    ahead: "AHEAD",
    done: "DONE",
    missed: "MISSED",
    none: "OFF",
    off: "OFF",
    overdue: "OVERDUE",
    planned: "PLANNED",
    skipped: "SKIPPED",
  };

  return keys[look];
}
