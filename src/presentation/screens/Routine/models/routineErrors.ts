import { RoutineRefused } from "@domain/entities/errors";
import { TranslationKeys } from "@presentation/i18n/types";

export type RoutineErrorCode =
  | "ASSIGNEE_DUPLICATED"
  | "ASSIGNEE_NOT_ALLOWED"
  | "ASSIGNEE_NOT_MEMBER"
  | "FREQUENCY_INVALID"
  | "ICON_NOT_FOUND"
  | "ROUTINE_ARCHIVED"
  | "ROUTINE_LIMIT"
  | "ROUTINE_NAME_TAKEN"
  | "ROUTINE_OWNER_CHANGE_NOT_ALLOWED"
  | "TASK_ARCHIVED"
  | "TASK_DATES_INVALID"
  | "TASK_LIMIT"
  | "TASK_NAME_TAKEN"
  | "TIME_INVALID";

const MESSAGES: Record<RoutineErrorCode, TranslationKeys> = {
  ASSIGNEE_DUPLICATED: "routines.errors.ASSIGNEE_DUPLICATED",
  ASSIGNEE_NOT_ALLOWED: "routines.errors.ASSIGNEE_NOT_ALLOWED",
  ASSIGNEE_NOT_MEMBER: "routines.errors.ASSIGNEE_NOT_MEMBER",
  FREQUENCY_INVALID: "routines.errors.FREQUENCY_INVALID",
  ICON_NOT_FOUND: "routines.errors.ICON_NOT_FOUND",
  ROUTINE_ARCHIVED: "routines.errors.ROUTINE_ARCHIVED",
  ROUTINE_LIMIT: "routines.errors.ROUTINE_LIMIT",
  ROUTINE_NAME_TAKEN: "routines.errors.ROUTINE_NAME_TAKEN",
  ROUTINE_OWNER_CHANGE_NOT_ALLOWED:
    "routines.errors.ROUTINE_OWNER_CHANGE_NOT_ALLOWED",
  TASK_ARCHIVED: "routines.errors.TASK_ARCHIVED",
  TASK_DATES_INVALID: "routines.errors.TASK_DATES_INVALID",
  TASK_LIMIT: "routines.errors.TASK_LIMIT",
  TASK_NAME_TAKEN: "routines.errors.TASK_NAME_TAKEN",
  TIME_INVALID: "routines.errors.TIME_INVALID",
};

// Spec 173 section 7: the 422 code of a refusal; undefined for any other error.
export function routineErrorCode(error: unknown): RoutineErrorCode | undefined {
  if (error instanceof RoutineRefused && error.routineCode in MESSAGES) {
    return error.routineCode as RoutineErrorCode;
  }

  return undefined;
}

// The message of an error: its code's text, or the generic one (an archived family answers a code the app has no
// text for).
export function routineErrorKey(error: unknown): TranslationKeys {
  const code = routineErrorCode(error);

  return code ? MESSAGES[code] : "routines.errors.generic";
}
