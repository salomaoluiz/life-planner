import {
  ApiBusinessError,
  RoutineRefused,
  RoutineStale,
} from "@domain/entities/errors";

import handleFinancialApiError from "../../financial/financialApiError";

export const ROUTINE_ERROR_CODES = [
  "ASSIGNEE_DUPLICATED",
  "ASSIGNEE_NOT_ALLOWED",
  "ASSIGNEE_NOT_MEMBER",
  "DATE_OUT_OF_RANGE",
  "FREQUENCY_INVALID",
  "ICON_NOT_FOUND",
  "MARK_DATE_NOT_DUE",
  "MARK_DATE_OUT_OF_RANGE",
  "MARK_DONE_BY_INVALID",
  "ROTATION_MEMBER_DUPLICATED",
  "ROTATION_MEMBER_NOT_MEMBER",
  "ROTATION_MEMBERS_COUNT",
  "ROTATION_NOT_ALLOWED",
  "ROTATION_START_INVALID",
  "ROTATION_UNIT_INVALID",
  "ROTATION_WITH_ASSIGNEES",
  "ROUTINE_ARCHIVED",
  "ROUTINE_LIMIT",
  "ROUTINE_NAME_TAKEN",
  "ROUTINE_OWNER_CHANGE_NOT_ALLOWED",
  "SKIP_REASON_TOO_LONG",
  "TASK_ARCHIVED",
  "TASK_DATES_INVALID",
  "TASK_LIMIT",
  "TASK_NAME_TAKEN",
  "TIME_INVALID",
  "WEEK_NOT_MONDAY",
  "WEEK_OUT_OF_RANGE",
  "WEEK_TARGET_REACHED",
  "WEIGHT_INVALID",
  "WEIGHT_NOT_ALLOWED",
] as const;

const CODES = new Set<string>(ROUTINE_ERROR_CODES);

// Spec 173 section 7: the routine rules answer 422 with a code; everything else is the common handling.
function handleRoutineApiError(
  error: unknown,
  context: Record<string, unknown>,
  fields?: Record<string, unknown>,
): never {
  if (
    error instanceof ApiBusinessError &&
    (error.statusCode === 422 || error.statusCode === 409)
  ) {
    const code = error.body?.code;

    // Spec 176 FR 10: a stale suggestion is not a form error.
    if (error.statusCode === 409 && code === "TASK_ASSIGNEES_CHANGED") {
      throw new RoutineStale();
    }

    if (typeof code === "string" && CODES.has(code)) {
      throw new RoutineRefused(code, error.details);
    }
  }

  return handleFinancialApiError(error, context, { fields });
}

export default handleRoutineApiError;
