import { ApiBusinessError, RoutineRefused } from "@domain/entities/errors";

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
  "WEEK_TARGET_REACHED",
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

    if (typeof code === "string" && CODES.has(code)) {
      throw new RoutineRefused(code, error.details);
    }
  }

  return handleFinancialApiError(error, context, { fields });
}

export default handleRoutineApiError;
