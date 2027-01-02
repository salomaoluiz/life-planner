import {
  ROUTINE_MARK_WINDOW_DAYS,
  RoutineWeekItem,
} from "@domain/entities/routine/RoutineEntities";

import { addDays } from "./routineSchedule";
import { swapMenuItems } from "./routineSwapRules";

// Spec 178 FR 15-16: the actions of one occurrence of the week, in the order of the artboard.
export type WeekAction =
  | "cancel"
  | "change"
  // Spec 190 FR 16: "Comments"; the screen adds it (this service lists the base actions).
  | "comments"
  | "done"
  | "doNow"
  // Spec 191 FR 18: a goal task logs "+step", "Other value" (the entries modal) and "Undo" (the last entry) instead of "Mark done".
  | "goalAdd"
  | "goalOther"
  | "goalUndo"
  | "history"
  | "markBy"
  // Spec 185 FR 22: "Mark done with a note" follows the mark entry; the screen adds it (this service lists the base actions).
  | "markNote"
  | "open"
  | "pass"
  | "skip"
  | "swap"
  | "undo";

export interface WeekActions {
  actions: WeekAction[];
  // Why nothing can be done to the item (the detail says it); null when the window is open.
  reason: "OUT_OF_WINDOW" | null;
}

export interface WeekActionsInput {
  isFamily: boolean;
  item: RoutineWeekItem;
  meId: string;
  readOnly: boolean;
  today: string;
}

// FR 16: mark, skip, undo and mark by are for `[today - 7, today + 7]` (a pending ONCE stays markable, spec 174).
export function inMarkWindow(item: RoutineWeekItem, today: string): boolean {
  const inside =
    item.dueDate >= addDays(today, -ROUTINE_MARK_WINDOW_DAYS) &&
    item.dueDate <= addDays(today, ROUTINE_MARK_WINDOW_DAYS);

  return inside || (item.task.frequencyKind === "ONCE" && item.mark === null);
}

export function routineWeekActions(input: WeekActionsInput): WeekActions {
  const { isFamily, item, meId, readOnly, today } = input;

  if (readOnly) {
    return { actions: ["open", "history"], reason: null };
  }

  const requests = swapMenuItems({
    isFamily,
    meId,
    occurrence: item,
    readOnly,
    today,
  });
  const marking = inMarkWindow(item, today);
  const marked = item.mark !== null;
  const actions: WeekAction[] = [];

  const goal = item.goal;

  if (marking && goal && item.mark?.status !== "SKIPPED") {
    actions.push("goalAdd", "goalOther");

    if (goal.total > 0) {
      actions.push("goalUndo");
    }

    if (!marked) {
      actions.push("skip");
    }
  } else if (marking && !marked) {
    actions.push(item.dueDate > today ? "doNow" : "done", "skip");
  }

  if (requests.includes("change")) {
    actions.push("change");
  }

  if (requests.includes("pass")) {
    actions.push("pass");
  }

  if (requests.includes("swap")) {
    actions.push("swap");
  }

  if (marking && !marked && isFamily) {
    actions.push("markBy");
  }

  if (requests.includes("cancel")) {
    actions.push("cancel");
  }

  // Spec 191: the `DONE` of a goal task is the entries' to undo (the API answers GOAL_TASK_USE_ENTRIES).
  if (marking && marked && !(goal && item.mark?.status === "DONE")) {
    actions.push("undo");
  }

  // Spec 182 FR 2: "View task history" after "See task"; a read, so it stays in a read-only family.
  actions.push("open", "history");

  return {
    actions,
    reason:
      !marking &&
      !actions.some((action) => action !== "open" && action !== "history")
        ? "OUT_OF_WINDOW"
        : null,
  };
}
