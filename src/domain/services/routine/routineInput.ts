import {
  CreateRoutineTaskInput,
  ROUTINE_SKIP_REASON_MAX,
  SetMarkInput,
  UpdateRoutineTaskInput,
} from "@domain/entities/routine/RoutineEntities";

import { collapseFrequency } from "./routineWeekdays";

export function emptyToNull(value?: null | string): null | string {
  const trimmed = value?.trim() ?? "";

  return trimmed === "" ? null : trimmed;
}

// Spec 174 FR 15: the skip text is trimmed and an empty one is not sent; the reason key travels as it is. A text over
// the limit is refused here (`null`) so the use case answers the same code as the API.
export function normalizeMarkInput(input: SetMarkInput): null | SetMarkInput {
  if (input.status === "DONE") {
    return input.doneById
      ? { doneById: input.doneById, status: "DONE" }
      : input;
  }

  const text = emptyToNull(input.skipReason);

  if (text !== null && text.length > ROUTINE_SKIP_REASON_MAX) {
    return null;
  }

  return {
    status: "SKIPPED",
    ...(input.skipReasonKey ? { skipReasonKey: input.skipReasonKey } : {}),
    ...(text === null ? {} : { skipReason: text }),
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

  return {
    ...input,
    ...(frequency ? { frequency } : {}),
    ...(once ? { endDate: null } : {}),
    ...(input.name === undefined ? {} : { name: input.name.trim() }),
    ...(input.notes === undefined ? {} : { notes: emptyToNull(input.notes) }),
  };
}
