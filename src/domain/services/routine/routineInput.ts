import {
  CreateRoutineTaskInput,
  UpdateRoutineTaskInput,
} from "@domain/entities/routine/RoutineEntities";

import { collapseFrequency } from "./routineWeekdays";

export function emptyToNull(value?: null | string): null | string {
  const trimmed = value?.trim() ?? "";

  return trimmed === "" ? null : trimmed;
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
