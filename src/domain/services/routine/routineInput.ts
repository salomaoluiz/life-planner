import { RoutineRefused } from "@domain/entities/errors";
import {
  CreateRoutineTaskInput,
  ROUTINE_MARK_NOTE_MAX,
  ROUTINE_SKIP_REASON_MAX,
  RoutineRotationInput,
  RoutineScheduleMode,
  SetMarkInput,
  TaskFrequency,
  UpdateRoutineTaskInput,
} from "@domain/entities/routine/RoutineEntities";
import {
  RoutineConsumptionInput,
  RoutineStockLinkInput,
} from "@domain/entities/routine/RoutineStockEntities";

import { collapseFrequency } from "./routineWeekdays";

// Spec 186 FR 9: the `consumption` of a done mark; an entry with a `skip` carries no quantity worth sending.
export function consumptionBody(
  consumption: RoutineConsumptionInput[],
): Record<string, unknown>[] {
  return consumption.map((entry) => ({
    itemId: entry.itemId,
    ...(entry.skip === true ? { skip: true } : {}),
    ...(entry.quantity === undefined || entry.skip === true
      ? {}
      : { quantity: quantityBody(entry.quantity) }),
  }));
}

export function emptyToNull(value?: null | string): null | string {
  const trimmed = value?.trim() ?? "";

  return trimmed === "" ? null : trimmed;
}

// Spec 185 FR 10: the API refuses `weekdays` on a `WEEK` frequency that counts from the last time done
// (`FREQUENCY_INVALID`), so the write body drops them (the app models that frequency with an empty list).
export function frequencyBody(
  frequency: TaskFrequency,
  scheduleMode?: RoutineScheduleMode,
): Record<string, unknown> {
  if (
    scheduleMode === "FROM_LAST_DONE" &&
    frequency.kind === "INTERVAL" &&
    frequency.unit === "WEEK"
  ) {
    return { interval: frequency.interval, kind: "INTERVAL", unit: "WEEK" };
  }

  return { ...frequency };
}

// The body of a mark write: `consumption` is sent only when the mark has it.
export function markWriteBody(input: SetMarkInput): Record<string, unknown> {
  return input.status === "DONE" && input.consumption !== undefined
    ? { ...input, consumption: consumptionBody(input.consumption) }
    : { ...input };
}

// Spec 174 FR 15: the skip text is trimmed and an empty one is not sent; the reason key travels as it is. A text over
// the limit is refused here (`null`) so the use case answers the same code as the API.
// Spec 185 FR 13: the note of a DONE mark is trimmed; an empty one is sent as `null` (it clears the note) and a text over
// the limit is refused with the same code as the API.
export function normalizeMarkInput(input: SetMarkInput): null | SetMarkInput {
  if (input.status === "DONE") {
    const note = normalizeNote(input.note);
    const comment = commentOf(input.comment);

    return {
      ...(comment ? { comment } : {}),
      ...(input.consumption === undefined
        ? {}
        : { consumption: input.consumption }),
      ...(input.doneById ? { doneById: input.doneById } : {}),
      ...(input.doneOn ? { doneOn: input.doneOn } : {}),
      ...(note === undefined ? {} : { note }),
      status: "DONE",
    };
  }

  const text = emptyToNull(input.skipReason);

  if (text !== null && text.length > ROUTINE_SKIP_REASON_MAX) {
    return null;
  }

  const comment = commentOf(input.comment);

  return {
    ...(comment ? { comment } : {}),
    status: "SKIPPED",
    ...(input.skipReasonKey ? { skipReasonKey: input.skipReasonKey } : {}),
    ...(text === null ? {} : { skipReason: text }),
  };
}

// Spec 175: trimmed ids; the start person is dropped when it is the first member (the server default). Duplicates and
// counts are the API's to refuse.
export function normalizeRotationInput(
  rotation: RoutineRotationInput,
): RoutineRotationInput {
  const memberIds = rotation.memberIds.map((id) => id.trim());
  const start = rotation.startMemberId?.trim();

  return {
    memberIds,
    ...(start && start !== memberIds[0] ? { startMemberId: start } : {}),
    unit: rotation.unit,
  };
}

// A routine: the name is trimmed and an empty description clears it (null).
export function normalizeRoutineInput<
  T extends { description?: null | string; name?: string },
>(params: T): T {
  return {
    ...params,
    ...(params.description === undefined
      ? {}
      : { description: emptyToNull(params.description) }),
    ...(params.name === undefined ? {} : { name: params.name.trim() }),
  };
}

// Spec 173 FR 9, 28: the cheap checks the form relies on before the call. All seven weekdays every week is "every
// day"; a one-time task carries no end date; names are trimmed and an empty note or description is null.
export function normalizeTaskInput<
  T extends CreateRoutineTaskInput | UpdateRoutineTaskInput,
>(input: T): T {
  const frequency = input.frequency
    ? collapseFrequency(input.frequency)
    : undefined;
  const once = frequency?.kind === "ONCE";
  const rotation = input.rotation
    ? normalizeRotationInput(input.rotation)
    : input.rotation;

  // Spec 175 FR 2: a rotation task stores no assignee rows (defense, the API answers the same code).
  if (rotation && (input.assigneeIds?.length ?? 0) > 0) {
    throw new RoutineRefused("ROTATION_WITH_ASSIGNEES");
  }

  // Spec 176 FR 10: the guard only makes sense with the new assignees it protects.
  const dropGuard =
    "expectedAssigneeIds" in input && (input.assigneeIds?.length ?? 0) === 0;
  const result = {
    ...input,
    ...(rotation === undefined ? {} : { rotation }),
    ...(frequency ? { frequency } : {}),
    ...(once ? { endDate: null } : {}),
    ...(input.name === undefined ? {} : { name: input.name.trim() }),
    ...(input.notes === undefined ? {} : { notes: emptyToNull(input.notes) }),
  };

  if (dropGuard) {
    delete (result as UpdateRoutineTaskInput).expectedAssigneeIds;
  }

  return result;
}

// Spec 186: the quantities travel as decimal strings with 3 places ("0.200").
export function quantityBody(quantity: number): string {
  return quantity.toFixed(3);
}

// Spec 186 FR 3: the whole link list of a task write (`[]` removes every link).
export function stockItemsBody(
  links: RoutineStockLinkInput[],
): Record<string, unknown>[] {
  return links.map((link) => ({
    itemId: link.itemId,
    quantity: quantityBody(link.quantity),
  }));
}

// The body of a task write (a task or a template task) with the frequency in its wire form and the links as strings.
export function taskWriteBody<
  T extends {
    frequency?: TaskFrequency;
    scheduleMode?: RoutineScheduleMode;
    stockItems?: RoutineStockLinkInput[];
  },
>(body: T): Record<string, unknown> {
  return {
    ...body,
    ...(body.frequency
      ? { frequency: frequencyBody(body.frequency, body.scheduleMode) }
      : {}),
    ...(body.stockItems === undefined
      ? {}
      : { stockItems: stockItemsBody(body.stockItems) }),
  };
}

// Spec 190 FR 10: an empty comment is not sent; the text rules (length, lines) are the screen's and the API's.
function commentOf(
  comment: undefined | { body: string },
): undefined | { body: string } {
  const body = comment?.body.trim() ?? "";

  return body === "" ? undefined : { body };
}

function normalizeNote(note?: null | string): null | string | undefined {
  if (note === undefined) {
    return undefined;
  }

  const text = emptyToNull(note);

  if (text !== null && text.length > ROUTINE_MARK_NOTE_MAX) {
    throw new RoutineRefused("NOTE_TOO_LONG");
  }

  return text;
}
