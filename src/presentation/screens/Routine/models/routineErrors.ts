import { RoutineRefused } from "@domain/entities/errors";
import { TranslationKeys } from "@presentation/i18n/types";

export type RoutineErrorCode =
  | "ASSIGNEE_DUPLICATED"
  | "ASSIGNEE_NOT_ALLOWED"
  | "ASSIGNEE_NOT_MEMBER"
  | "DATE_OUT_OF_RANGE"
  | "FREQUENCY_INVALID"
  | "ICON_NOT_FOUND"
  | "MARK_DATE_NOT_DUE"
  | "MARK_DATE_OUT_OF_RANGE"
  | "MARK_DONE_BY_INVALID"
  | "ROTATION_MEMBER_DUPLICATED"
  | "ROTATION_MEMBER_NOT_MEMBER"
  | "ROTATION_MEMBERS_COUNT"
  | "ROTATION_NOT_ALLOWED"
  | "ROTATION_START_INVALID"
  | "ROTATION_UNIT_INVALID"
  | "ROTATION_WITH_ASSIGNEES"
  | "ROUTINE_ARCHIVED"
  | "ROUTINE_LIMIT"
  | "ROUTINE_NAME_TAKEN"
  | "ROUTINE_OWNER_CHANGE_NOT_ALLOWED"
  | "SKIP_REASON_TOO_LONG"
  | "TASK_ARCHIVED"
  | "TASK_ASSIGNEES_CHANGED"
  | "TASK_DATES_INVALID"
  | "TASK_LIMIT"
  | "TASK_NAME_TAKEN"
  | "TIME_INVALID"
  | "WEEK_NOT_MONDAY"
  | "WEEK_OUT_OF_RANGE"
  | "WEEK_TARGET_REACHED"
  | "WEIGHT_INVALID"
  | "WEIGHT_NOT_ALLOWED";

const MESSAGES: Record<RoutineErrorCode, TranslationKeys> = {
  ASSIGNEE_DUPLICATED: "routines.errors.ASSIGNEE_DUPLICATED",
  ASSIGNEE_NOT_ALLOWED: "routines.errors.ASSIGNEE_NOT_ALLOWED",
  ASSIGNEE_NOT_MEMBER: "routines.errors.ASSIGNEE_NOT_MEMBER",
  DATE_OUT_OF_RANGE: "routines.errors.DATE_OUT_OF_RANGE",
  FREQUENCY_INVALID: "routines.errors.FREQUENCY_INVALID",
  ICON_NOT_FOUND: "routines.errors.ICON_NOT_FOUND",
  MARK_DATE_NOT_DUE: "routines.errors.MARK_DATE_NOT_DUE",
  MARK_DATE_OUT_OF_RANGE: "routines.errors.MARK_DATE_OUT_OF_RANGE",
  MARK_DONE_BY_INVALID: "routines.errors.MARK_DONE_BY_INVALID",
  ROTATION_MEMBER_DUPLICATED: "routines.errors.ROTATION_MEMBER_DUPLICATED",
  ROTATION_MEMBER_NOT_MEMBER: "routines.errors.ROTATION_MEMBER_NOT_MEMBER",
  ROTATION_MEMBERS_COUNT: "routines.errors.ROTATION_MEMBERS_COUNT",
  ROTATION_NOT_ALLOWED: "routines.errors.ROTATION_NOT_ALLOWED",
  ROTATION_START_INVALID: "routines.errors.ROTATION_START_INVALID",
  ROTATION_UNIT_INVALID: "routines.errors.ROTATION_UNIT_INVALID",
  ROTATION_WITH_ASSIGNEES: "routines.errors.ROTATION_WITH_ASSIGNEES",
  ROUTINE_ARCHIVED: "routines.errors.ROUTINE_ARCHIVED",
  ROUTINE_LIMIT: "routines.errors.ROUTINE_LIMIT",
  ROUTINE_NAME_TAKEN: "routines.errors.ROUTINE_NAME_TAKEN",
  ROUTINE_OWNER_CHANGE_NOT_ALLOWED:
    "routines.errors.ROUTINE_OWNER_CHANGE_NOT_ALLOWED",
  SKIP_REASON_TOO_LONG: "routines.errors.SKIP_REASON_TOO_LONG",
  TASK_ARCHIVED: "routines.errors.TASK_ARCHIVED",
  TASK_ASSIGNEES_CHANGED: "routines.errors.TASK_ASSIGNEES_CHANGED",
  TASK_DATES_INVALID: "routines.errors.TASK_DATES_INVALID",
  TASK_LIMIT: "routines.errors.TASK_LIMIT",
  TASK_NAME_TAKEN: "routines.errors.TASK_NAME_TAKEN",
  TIME_INVALID: "routines.errors.TIME_INVALID",
  WEEK_NOT_MONDAY: "routines.errors.WEEK_NOT_MONDAY",
  WEEK_OUT_OF_RANGE: "routines.errors.WEEK_OUT_OF_RANGE",
  WEEK_TARGET_REACHED: "routines.errors.WEEK_TARGET_REACHED",
  WEIGHT_INVALID: "routines.errors.WEIGHT_INVALID",
  WEIGHT_NOT_ALLOWED: "routines.errors.WEIGHT_NOT_ALLOWED",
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
