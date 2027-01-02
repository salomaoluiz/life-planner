import {
  ApiBusinessError,
  RoutineExpenseRowPaid,
  RoutineRefused,
  RoutineStale,
} from "@domain/entities/errors";

import handleFinancialApiError from "../../financial/financialApiError";

export const ROUTINE_ERROR_CODES = [
  "CONSUMPTION_ITEM_NOT_LINKED",
  "ASSIGNEE_DUPLICATED",
  "ASSIGNEE_NOT_ALLOWED",
  "ASSIGNEE_NOT_MEMBER",
  "COMMENT_INVALID",
  "COMMENT_LIMIT",
  "DATE_OUT_OF_RANGE",
  "DONE_ON_INVALID",
  "EXPENSE_CATEGORY_NOT_ALLOWED",
  "EXPENSE_PLAN_NOT_ALLOWED",
  "EXPENSE_PLAN_REMOVE_FIRST",
  "EXPENSE_SOURCE_NOT_ALLOWED",
  "FREQUENCY_INVALID",
  "GOAL_DATE_NOT_ALLOWED",
  "GOAL_ENTRY_LIMIT",
  "GOAL_ENTRY_NOT_FOUND",
  "GOAL_FREQUENCY_NOT_ALLOWED",
  "GOAL_INVALID",
  "GOAL_NOT_SET",
  "GOAL_PERSONAL_ONLY",
  "GOAL_TASK_USE_ENTRIES",
  "ICON_NOT_FOUND",
  "LAST_DONE_INVALID",
  "MARK_DATE_NOT_DUE",
  "MARK_DATE_OUT_OF_RANGE",
  "MARK_DONE_BY_INVALID",
  "MARK_NOT_ALLOWED",
  "MARK_NOT_LATEST",
  "MENTION_NOT_ALLOWED",
  "MESSAGE_TOO_LONG",
  "NOT_ALLOWED_OWN_REQUEST",
  "NOT_COMMENT_AUTHOR",
  "NOT_ENOUGH_POINTS",
  "NOTE_NOT_ALLOWED",
  "NOTE_TOO_LONG",
  "OCCURRENCE_NOT_FOUND",
  "OCCURRENCE_SKIPPED",
  "OWNER_NOT_MEMBER",
  "POINTS_DISABLED",
  "REDEMPTION_NOT_OPEN",
  "REWARD_ARCHIVED",
  "REWARD_LIMIT",
  "REWARD_NAME_TAKEN",
  "ROOM_LIMIT",
  "ROOM_NAME_TAKEN",
  "ROOM_NOT_IN_OWNER",
  "ROOM_ORDER_INVALID",
  "ROTATION_MEMBER_DUPLICATED",
  "ROTATION_MEMBER_NOT_MEMBER",
  "ROTATION_MEMBERS_COUNT",
  "ROTATION_NOT_ALLOWED",
  "ROTATION_START_INVALID",
  "ROTATION_UNIT_INVALID",
  "ROTATION_UNIT_NOT_ALLOWED",
  "ROTATION_WITH_ASSIGNEES",
  "ROUTINE_ARCHIVED",
  "ROUTINE_LINK_NOT_ALLOWED",
  "ROUTINE_LIMIT",
  "ROUTINE_NAME_TAKEN",
  "ROUTINE_OWNER_CHANGE_NOT_ALLOWED",
  "ROUTINE_TEMPLATE_EMPTY",
  "ROUTINE_TEMPLATE_LIMIT",
  "ROUTINE_TEMPLATE_NAME_TAKEN",
  "ROUTINE_TEMPLATE_NOTHING_TO_ADD",
  "SCHEDULE_MODE_NOT_ALLOWED",
  "SKIP_REASON_TOO_LONG",
  "SWAP_COUNTERPART_INVALID",
  "SWAP_NOT_ALLOWED",
  "SWAP_TARGET_INVALID",
  "SWAP_TARGET_REQUIRED",
  "TASK_ARCHIVED",
  "TASK_DATES_INVALID",
  "TASK_LIMIT",
  "TASK_NOT_IN_ROUTINE",
  "TASK_NAME_TAKEN",
  "TIME_INVALID",
  "WEEK_NOT_MONDAY",
  "WEEK_OUT_OF_RANGE",
  "WEEK_TARGET_REACHED",
  "WEIGHT_INVALID",
  "STOCK_ITEM_NOT_FOUND",
  "STOCK_ITEM_NOT_IN_OWNER",
  "STOCK_LINK_DUPLICATE",
  "STOCK_LINK_LIMIT",
  "STOCK_QUANTITY_INVALID",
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
    (error.statusCode === 422 ||
      error.statusCode === 409 ||
      // Spec 191: an entry that is gone (deleted on another device) answers 404 with a code of its own.
      (error.statusCode === 404 &&
        error.body?.code === "GOAL_ENTRY_NOT_FOUND") ||
      // Spec 189 (answering your own reward request) and spec 190 (editing someone else's comment): the 403s with a
      // code of their own.
      (error.statusCode === 403 &&
        (error.body?.code === "NOT_ALLOWED_OWN_REQUEST" ||
          error.body?.code === "NOT_COMMENT_AUTHOR")))
  ) {
    const code = error.body?.code;

    // Spec 188 FR 10: the undo of a mark whose expense is already paid; the mark stays.
    if (
      error.statusCode === 409 &&
      code === "EXPENSE_ROW_PAID" &&
      typeof error.body?.rowId === "string"
    ) {
      throw new RoutineExpenseRowPaid(error.body.rowId);
    }

    // Spec 176 FR 10: a stale suggestion is not a form error. Spec 177 FR 12: a request that is no longer open (or
    // whose occurrence moved) is the same: the screen refetches.
    if (
      error.statusCode === 409 &&
      (code === "TASK_ASSIGNEES_CHANGED" ||
        code === "SWAP_REQUEST_NOT_OPEN" ||
        code === "SWAP_REQUEST_STALE")
    ) {
      throw new RoutineStale();
    }

    if (typeof code === "string" && CODES.has(code)) {
      throw new RoutineRefused(
        code,
        { ...error.details, ...numericDetailsOf(error.body) },
        reasonOf(error.body),
        code === "ROUTINE_LINK_NOT_ALLOWED"
          ? refusedItemsOf(error.body)
          : undefined,
      );
    }
  }

  return handleFinancialApiError(error, context, { fields });
}

// Spec 189: the numeric fields of `details` (`NOT_ENOUGH_POINTS` carries `available` there), never free text.
function numericDetailsOf(
  body: Record<string, unknown>,
): Record<string, number> {
  const details = body.details;

  if (typeof details !== "object" || details === null) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(details).filter(([, value]) => typeof value === "number"),
  ) as Record<string, number>;
}

// `details.reason` of the error body (a code such as `NOT_OWNER`), never free text.
// Spec 188: `EXPENSE_PLAN_NOT_ALLOWED` carries it at the top level of the body.
function reasonOf(body: Record<string, unknown>): string | undefined {
  const details = body.details as Record<string, unknown> | undefined;

  if (typeof details?.reason === "string") {
    return details.reason;
  }

  return typeof body.reason === "string" ? body.reason : undefined;
}

// Spec 187: the groups a link was refused for (`items: [{ groupId, reason }]` of the error body).
function refusedItemsOf(
  body: Record<string, unknown>,
): { groupId: string; reason: string }[] {
  const items = Array.isArray(body.items) ? body.items : [];

  return items
    .filter(
      (item): item is { groupId: string; reason: string } =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Record<string, unknown>).groupId === "string" &&
        typeof (item as Record<string, unknown>).reason === "string",
    )
    .map((item) => ({ groupId: item.groupId, reason: item.reason }));
}

export default handleRoutineApiError;
