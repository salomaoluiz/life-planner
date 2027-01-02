import { RoutineRefused } from "@domain/entities/errors";
import { TranslationKeys } from "@presentation/i18n/types";

export type RoutineErrorCode =
  | "ASSIGNEE_DUPLICATED"
  | "ASSIGNEE_NOT_ALLOWED"
  | "ASSIGNEE_NOT_MEMBER"
  | "COMMENT_INVALID"
  | "COMMENT_LIMIT"
  | "CONSUMPTION_ITEM_NOT_LINKED"
  | "DATE_OUT_OF_RANGE"
  | "DONE_ON_INVALID"
  | "EXPENSE_CATEGORY_NOT_ALLOWED"
  | "EXPENSE_PLAN_NOT_ALLOWED"
  | "EXPENSE_PLAN_REMOVE_FIRST"
  | "EXPENSE_SOURCE_NOT_ALLOWED"
  | "FREQUENCY_INVALID"
  | "GOAL_DATE_NOT_ALLOWED"
  | "GOAL_ENTRY_LIMIT"
  | "GOAL_ENTRY_NOT_FOUND"
  | "GOAL_FREQUENCY_NOT_ALLOWED"
  | "GOAL_INVALID"
  | "GOAL_NOT_SET"
  | "GOAL_PERSONAL_ONLY"
  | "GOAL_TASK_USE_ENTRIES"
  | "ICON_NOT_FOUND"
  | "LAST_DONE_INVALID"
  | "MARK_DATE_NOT_DUE"
  | "MARK_DATE_OUT_OF_RANGE"
  | "MARK_DONE_BY_INVALID"
  | "MARK_NOT_ALLOWED"
  | "MARK_NOT_LATEST"
  | "MENTION_NOT_ALLOWED"
  | "MESSAGE_TOO_LONG"
  | "NOT_ALLOWED_OWN_REQUEST"
  | "NOT_COMMENT_AUTHOR"
  | "NOT_ENOUGH_POINTS"
  | "NOTE_NOT_ALLOWED"
  | "NOTE_TOO_LONG"
  | "OCCURRENCE_NOT_FOUND"
  | "OCCURRENCE_SKIPPED"
  | "OWNER_NOT_MEMBER"
  | "POINTS_DISABLED"
  | "REDEMPTION_NOT_OPEN"
  | "REWARD_ARCHIVED"
  | "REWARD_LIMIT"
  | "REWARD_NAME_TAKEN"
  | "ROOM_LIMIT"
  | "ROOM_NAME_TAKEN"
  | "ROOM_NOT_IN_OWNER"
  | "ROOM_ORDER_INVALID"
  | "ROTATION_MEMBER_DUPLICATED"
  | "ROTATION_MEMBER_NOT_MEMBER"
  | "ROTATION_MEMBERS_COUNT"
  | "ROTATION_NOT_ALLOWED"
  | "ROTATION_START_INVALID"
  | "ROTATION_UNIT_INVALID"
  | "ROTATION_UNIT_NOT_ALLOWED"
  | "ROTATION_WITH_ASSIGNEES"
  | "ROUTINE_ARCHIVED"
  | "ROUTINE_LIMIT"
  | "ROUTINE_LINK_NOT_ALLOWED"
  | "ROUTINE_NAME_TAKEN"
  | "ROUTINE_OWNER_CHANGE_NOT_ALLOWED"
  | "ROUTINE_TEMPLATE_EMPTY"
  | "ROUTINE_TEMPLATE_LIMIT"
  | "ROUTINE_TEMPLATE_NAME_TAKEN"
  | "ROUTINE_TEMPLATE_NOTHING_TO_ADD"
  | "SCHEDULE_MODE_NOT_ALLOWED"
  | "SKIP_REASON_TOO_LONG"
  | "STOCK_ITEM_NOT_FOUND"
  | "STOCK_ITEM_NOT_IN_OWNER"
  | "STOCK_LINK_DUPLICATE"
  | "STOCK_LINK_LIMIT"
  | "STOCK_QUANTITY_INVALID"
  | "SWAP_COUNTERPART_INVALID"
  | "SWAP_NOT_ALLOWED"
  | "SWAP_TARGET_INVALID"
  | "SWAP_TARGET_REQUIRED"
  | "TASK_ARCHIVED"
  | "TASK_ASSIGNEES_CHANGED"
  | "TASK_DATES_INVALID"
  | "TASK_LIMIT"
  | "TASK_NAME_TAKEN"
  | "TASK_NOT_IN_ROUTINE"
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
  COMMENT_INVALID: "routines.errors.COMMENT_INVALID",
  COMMENT_LIMIT: "routines.errors.COMMENT_LIMIT",
  CONSUMPTION_ITEM_NOT_LINKED: "routines.errors.CONSUMPTION_ITEM_NOT_LINKED",
  DATE_OUT_OF_RANGE: "routines.errors.DATE_OUT_OF_RANGE",
  DONE_ON_INVALID: "routines.errors.DONE_ON_INVALID",
  EXPENSE_CATEGORY_NOT_ALLOWED: "routines.errors.EXPENSE_CATEGORY_NOT_ALLOWED",
  EXPENSE_PLAN_NOT_ALLOWED: "routines.errors.EXPENSE_PLAN_NOT_ALLOWED",
  EXPENSE_PLAN_REMOVE_FIRST: "routines.errors.EXPENSE_PLAN_REMOVE_FIRST",
  EXPENSE_SOURCE_NOT_ALLOWED: "routines.errors.EXPENSE_SOURCE_NOT_ALLOWED",
  FREQUENCY_INVALID: "routines.errors.FREQUENCY_INVALID",
  GOAL_DATE_NOT_ALLOWED: "routines.errors.GOAL_DATE_NOT_ALLOWED",
  GOAL_ENTRY_LIMIT: "routines.errors.GOAL_ENTRY_LIMIT",
  GOAL_ENTRY_NOT_FOUND: "routines.errors.GOAL_ENTRY_NOT_FOUND",
  GOAL_FREQUENCY_NOT_ALLOWED: "routines.errors.GOAL_FREQUENCY_NOT_ALLOWED",
  GOAL_INVALID: "routines.errors.GOAL_INVALID",
  GOAL_NOT_SET: "routines.errors.GOAL_NOT_SET",
  GOAL_PERSONAL_ONLY: "routines.errors.GOAL_PERSONAL_ONLY",
  GOAL_TASK_USE_ENTRIES: "routines.errors.GOAL_TASK_USE_ENTRIES",
  ICON_NOT_FOUND: "routines.errors.ICON_NOT_FOUND",
  LAST_DONE_INVALID: "routines.errors.LAST_DONE_INVALID",
  MARK_DATE_NOT_DUE: "routines.errors.MARK_DATE_NOT_DUE",
  MARK_DATE_OUT_OF_RANGE: "routines.errors.MARK_DATE_OUT_OF_RANGE",
  MARK_DONE_BY_INVALID: "routines.errors.MARK_DONE_BY_INVALID",
  MARK_NOT_ALLOWED: "routines.errors.MARK_NOT_ALLOWED",
  MARK_NOT_LATEST: "routines.errors.MARK_NOT_LATEST",
  MENTION_NOT_ALLOWED: "routines.errors.MENTION_NOT_ALLOWED",
  MESSAGE_TOO_LONG: "routines.errors.MESSAGE_TOO_LONG",
  NOT_ALLOWED_OWN_REQUEST: "routines.errors.NOT_ALLOWED_OWN_REQUEST",
  NOT_COMMENT_AUTHOR: "routines.errors.NOT_COMMENT_AUTHOR",
  NOT_ENOUGH_POINTS: "routines.errors.NOT_ENOUGH_POINTS",
  NOTE_NOT_ALLOWED: "routines.errors.NOTE_NOT_ALLOWED",
  NOTE_TOO_LONG: "routines.errors.NOTE_TOO_LONG",
  OCCURRENCE_NOT_FOUND: "routines.errors.OCCURRENCE_NOT_FOUND",
  OCCURRENCE_SKIPPED: "routines.errors.OCCURRENCE_SKIPPED",
  OWNER_NOT_MEMBER: "routines.errors.OWNER_NOT_MEMBER",
  POINTS_DISABLED: "routines.errors.POINTS_DISABLED",
  REDEMPTION_NOT_OPEN: "routines.errors.REDEMPTION_NOT_OPEN",
  REWARD_ARCHIVED: "routines.errors.REWARD_ARCHIVED",
  REWARD_LIMIT: "routines.errors.REWARD_LIMIT",
  REWARD_NAME_TAKEN: "routines.errors.REWARD_NAME_TAKEN",
  ROOM_LIMIT: "routines.errors.ROOM_LIMIT",
  ROOM_NAME_TAKEN: "routines.errors.ROOM_NAME_TAKEN",
  ROOM_NOT_IN_OWNER: "routines.errors.ROOM_NOT_IN_OWNER",
  ROOM_ORDER_INVALID: "routines.errors.ROOM_ORDER_INVALID",
  ROTATION_MEMBER_DUPLICATED: "routines.errors.ROTATION_MEMBER_DUPLICATED",
  ROTATION_MEMBER_NOT_MEMBER: "routines.errors.ROTATION_MEMBER_NOT_MEMBER",
  ROTATION_MEMBERS_COUNT: "routines.errors.ROTATION_MEMBERS_COUNT",
  ROTATION_NOT_ALLOWED: "routines.errors.ROTATION_NOT_ALLOWED",
  ROTATION_START_INVALID: "routines.errors.ROTATION_START_INVALID",
  ROTATION_UNIT_INVALID: "routines.errors.ROTATION_UNIT_INVALID",
  ROTATION_UNIT_NOT_ALLOWED: "routines.errors.ROTATION_UNIT_NOT_ALLOWED",
  ROTATION_WITH_ASSIGNEES: "routines.errors.ROTATION_WITH_ASSIGNEES",
  ROUTINE_ARCHIVED: "routines.errors.ROUTINE_ARCHIVED",
  ROUTINE_LIMIT: "routines.errors.ROUTINE_LIMIT",
  ROUTINE_LINK_NOT_ALLOWED: "routines.errors.ROUTINE_LINK_NOT_ALLOWED",
  ROUTINE_NAME_TAKEN: "routines.errors.ROUTINE_NAME_TAKEN",
  ROUTINE_OWNER_CHANGE_NOT_ALLOWED:
    "routines.errors.ROUTINE_OWNER_CHANGE_NOT_ALLOWED",
  ROUTINE_TEMPLATE_EMPTY: "routines.errors.ROUTINE_TEMPLATE_EMPTY",
  ROUTINE_TEMPLATE_LIMIT: "routines.errors.ROUTINE_TEMPLATE_LIMIT",
  ROUTINE_TEMPLATE_NAME_TAKEN: "routines.errors.ROUTINE_TEMPLATE_NAME_TAKEN",
  ROUTINE_TEMPLATE_NOTHING_TO_ADD:
    "routines.errors.ROUTINE_TEMPLATE_NOTHING_TO_ADD",
  SCHEDULE_MODE_NOT_ALLOWED: "routines.errors.SCHEDULE_MODE_NOT_ALLOWED",
  SKIP_REASON_TOO_LONG: "routines.errors.SKIP_REASON_TOO_LONG",
  STOCK_ITEM_NOT_FOUND: "routines.errors.STOCK_ITEM_NOT_FOUND",
  STOCK_ITEM_NOT_IN_OWNER: "routines.errors.STOCK_ITEM_NOT_IN_OWNER",
  STOCK_LINK_DUPLICATE: "routines.errors.STOCK_LINK_DUPLICATE",
  STOCK_LINK_LIMIT: "routines.errors.STOCK_LINK_LIMIT",
  STOCK_QUANTITY_INVALID: "routines.errors.STOCK_QUANTITY_INVALID",
  SWAP_COUNTERPART_INVALID: "routines.errors.SWAP_COUNTERPART_INVALID",
  SWAP_NOT_ALLOWED: "routines.errors.SWAP_NOT_ALLOWED",
  SWAP_TARGET_INVALID: "routines.errors.SWAP_TARGET_INVALID",
  SWAP_TARGET_REQUIRED: "routines.errors.SWAP_TARGET_REQUIRED",
  TASK_ARCHIVED: "routines.errors.TASK_ARCHIVED",
  TASK_ASSIGNEES_CHANGED: "routines.errors.TASK_ASSIGNEES_CHANGED",
  TASK_DATES_INVALID: "routines.errors.TASK_DATES_INVALID",
  TASK_LIMIT: "routines.errors.TASK_LIMIT",
  TASK_NAME_TAKEN: "routines.errors.TASK_NAME_TAKEN",
  TASK_NOT_IN_ROUTINE: "routines.errors.TASK_NOT_IN_ROUTINE",
  TIME_INVALID: "routines.errors.TIME_INVALID",
  WEEK_NOT_MONDAY: "routines.errors.WEEK_NOT_MONDAY",
  WEEK_OUT_OF_RANGE: "routines.errors.WEEK_OUT_OF_RANGE",
  WEEK_TARGET_REACHED: "routines.errors.WEEK_TARGET_REACHED",
  WEIGHT_INVALID: "routines.errors.WEIGHT_INVALID",
  WEIGHT_NOT_ALLOWED: "routines.errors.WEIGHT_NOT_ALLOWED",
};

// Spec 188: why a plan is not allowed (`reason` of `EXPENSE_PLAN_NOT_ALLOWED`).
const PLAN_NOT_ALLOWED = {
  FREQUENCY: "routines.expensePlan.notAllowed.FREQUENCY",
  ROUTINE_ARCHIVED: "routines.expensePlan.notAllowed.ROUTINE_ARCHIVED",
  WEEKDAYS: "routines.expensePlan.notAllowed.WEEKDAYS",
} as const satisfies Record<string, TranslationKeys>;

const NOT_ALLOWED = {
  ALREADY_REQUESTED: "routines.swap.error.notAllowed.ALREADY_REQUESTED",
  ASSIGNMENT_MODE: "routines.swap.error.notAllowed.ASSIGNMENT_MODE",
  MARKED: "routines.swap.error.notAllowed.MARKED",
  MISSED: "routines.swap.error.notAllowed.MISSED",
  NOT_FAMILY: "routines.swap.error.notAllowed.NOT_FAMILY",
  NOT_OWNER: "routines.swap.error.notAllowed.NOT_OWNER",
  OUT_OF_RANGE: "routines.swap.error.notAllowed.OUT_OF_RANGE",
  OVERDUE: "routines.swap.error.notAllowed.OVERDUE",
  TIMES_PER_WEEK: "routines.swap.error.notAllowed.TIMES_PER_WEEK",
} as const satisfies Record<string, TranslationKeys>;

// Spec 187: why a group cannot be linked (`RoutineLinkRefusal`), by reason.
export const LINK_REFUSAL_KEYS = {
  EXTERNALLY_LOCKED: "routines.linkExpenses.refusal.EXTERNALLY_LOCKED",
  OWNER_NOT_ALLOWED: "routines.linkExpenses.refusal.OWNER_NOT_ALLOWED",
  STOCK_PURCHASE: "routines.linkExpenses.refusal.STOCK_PURCHASE",
  SYSTEM_ROW: "routines.linkExpenses.refusal.SYSTEM_ROW",
  TRANSFER: "routines.linkExpenses.refusal.TRANSFER",
} as const satisfies Record<string, TranslationKeys>;

// The text of one refused group's reason; an unknown reason has no text of its own (the generic link message shows).
export function linkRefusalKey(reason: string): TranslationKeys | undefined {
  return reason in LINK_REFUSAL_KEYS
    ? LINK_REFUSAL_KEYS[reason as keyof typeof LINK_REFUSAL_KEYS]
    : undefined;
}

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
  const reason = error instanceof RoutineRefused ? error.reason : undefined;

  // Spec 177 FR 2: a refused request says why (`details.reason`).
  if (code === "SWAP_NOT_ALLOWED" && reason && reason in NOT_ALLOWED) {
    return NOT_ALLOWED[reason as keyof typeof NOT_ALLOWED];
  }

  // Spec 188: a refused plan says why (`reason`).
  if (
    code === "EXPENSE_PLAN_NOT_ALLOWED" &&
    reason &&
    reason in PLAN_NOT_ALLOWED
  ) {
    return PLAN_NOT_ALLOWED[reason as keyof typeof PLAN_NOT_ALLOWED];
  }

  // Spec 191 FR 13: the move to a family is refused while tasks carry a goal (the modal adds the count).
  if (code === "GOAL_PERSONAL_ONLY" && reason === "MOVE") {
    return "routines.goal.moveBlocked";
  }

  return code ? MESSAGES[code] : "routines.errors.generic";
}
