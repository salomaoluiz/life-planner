import {
  ROUTINE_MARK_WINDOW_DAYS,
  RoutineOccurrence,
  RoutineSwapKind,
  RoutineTurnRow,
  SWAP_MESSAGE_MAX,
  SWAP_REQUEST_DAYS_AHEAD,
} from "@domain/entities/routine/RoutineEntities";

import { routineIsMissed } from "./routineMissedRule";
import { addDays } from "./routineSchedule";

export interface SwapDraft {
  kind: RoutineSwapKind;
  message: string;
  option: null | { dueDate: string; taskId: string };
  // `FAMILY` = open to every member (PASS only); null = nobody picked yet.
  targetId: null | string;
}

// Spec 177 FR 2, 8-9, 15: pure rules of the request menu and of the request modal (the API decides every write).
export type SwapDraftError =
  | "MESSAGE_TOO_LONG"
  | "OPTION_REQUIRED"
  | "TARGET_REQUIRED";

export interface SwapMenuInput {
  isFamily: boolean;
  meId: string;
  occurrence: RoutineOccurrence;
  readOnly: boolean;
  today: string;
}

export type SwapMenuItem = "cancel" | "change" | "pass" | "swap";

export const SWAP_FAMILY_TARGET = "FAMILY";

// FR 15: any member changes the owner of an unmarked occurrence of a task that has one, in `[today - 7, today + 14]`.
export function canChangeOwner(input: SwapMenuInput): boolean {
  const { occurrence } = input;

  // Spec 179 FR 15: a missed turn cannot be handed over (the API answers SWAP_NOT_ALLOWED MISSED).
  const missed =
    occurrence.state === "MISSED" ||
    routineIsMissed({
      clock: { today: input.today },
      frequencyKind: occurrence.task.frequencyKind,
      mark: occurrence.mark,
      missedOn: occurrence.missedOn,
    });

  return (
    input.isFamily &&
    !input.readOnly &&
    !missed &&
    occurrence.mark === null &&
    occurrence.ownerUserId !== null &&
    occurrence.task.frequencyKind !== "TIMES_PER_WEEK" &&
    occurrence.dueDate >= addDays(input.today, -ROUTINE_MARK_WINDOW_DAYS) &&
    occurrence.dueDate <= addDays(input.today, SWAP_REQUEST_DAYS_AHEAD)
  );
}

// FR 2 as the client sees it: the API sends `canRequest`, the client adds what it can read without a round trip.
export function canRequestOccurrence(input: {
  isFamily: boolean;
  meId: string;
  occurrence: RoutineOccurrence;
  today: string;
}): boolean {
  const { occurrence } = input;

  return (
    input.isFamily &&
    occurrence.canRequest &&
    occurrence.ownerUserId === input.meId &&
    occurrence.mark === null &&
    occurrence.task.frequencyKind !== "TIMES_PER_WEEK" &&
    occurrence.dueDate >= input.today &&
    occurrence.dueDate <= addDays(input.today, SWAP_REQUEST_DAYS_AHEAD) &&
    occurrence.request?.status !== "OPEN"
  );
}

// The request items of the row menu, in menu order: "Ask someone", "Swap", "Change", "Cancel request".
export function swapMenuItems(input: SwapMenuInput): SwapMenuItem[] {
  if (input.readOnly || !input.isFamily || input.occurrence.mark !== null) {
    return [];
  }

  const items: SwapMenuItem[] = [];

  if (canRequestOccurrence(input)) {
    items.push("pass", "swap");
  }

  if (canChangeOwner(input)) {
    items.push("change");
  }

  if (
    input.occurrence.request?.status === "OPEN" &&
    input.occurrence.ownerUserId === input.meId
  ) {
    items.push("cancel");
  }

  return items;
}

// The same menu for a row of the "Next 14 days" list (spec 177 FR 23): the API says whether it can be requested.
export function turnRowMenuItems(input: {
  meId: string;
  row: RoutineTurnRow;
  today: string;
}): SwapMenuItem[] {
  const { row } = input;
  const mine = row.ownerUserId === input.meId;
  const items: SwapMenuItem[] = [];

  if (mine && row.canRequest && row.request?.status !== "OPEN") {
    items.push("pass", "swap");
  }

  if (
    row.ownerUserId !== null &&
    row.dueDate >= addDays(input.today, -ROUTINE_MARK_WINDOW_DAYS) &&
    row.dueDate <= addDays(input.today, SWAP_REQUEST_DAYS_AHEAD)
  ) {
    items.push("change");
  }

  if (mine && row.request?.status === "OPEN") {
    items.push("cancel");
  }

  return items;
}

// FR 8-9: a swap needs a person and one of their occurrences; a pass needs a person or the whole family; the note is
// trimmed and at most 200 characters.
export function validateSwapDraft(draft: SwapDraft): {
  error?: SwapDraftError;
  valid: boolean;
} {
  if (draft.message.trim().length > SWAP_MESSAGE_MAX) {
    return { error: "MESSAGE_TOO_LONG", valid: false };
  }

  if (draft.targetId === null) {
    return { error: "TARGET_REQUIRED", valid: false };
  }

  if (draft.kind === "SWAP") {
    if (draft.targetId === SWAP_FAMILY_TARGET) {
      return { error: "TARGET_REQUIRED", valid: false };
    }

    if (draft.option === null) {
      return { error: "OPTION_REQUIRED", valid: false };
    }
  }

  return { valid: true };
}
