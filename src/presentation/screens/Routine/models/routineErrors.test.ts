import { GenericError, RoutineRefused } from "@domain/entities/errors";

import {
  linkRefusalKey,
  routineErrorCode,
  routineErrorKey,
} from "./routineErrors";

it("SHOULD read the code of a routine refusal", () => {
  expect(routineErrorCode(new RoutineRefused("TASK_LIMIT"))).toBe("TASK_LIMIT");
  expect(routineErrorKey(new RoutineRefused("TASK_LIMIT"))).toBe(
    "routines.errors.TASK_LIMIT",
  );
});

it("SHOULD fall back to the generic message for an unknown code OR another error", () => {
  expect(routineErrorCode(new RoutineRefused("SOMETHING"))).toBeUndefined();
  expect(routineErrorKey(new RoutineRefused("SOMETHING"))).toBe(
    "routines.errors.generic",
  );
  expect(routineErrorKey(new GenericError())).toBe("routines.errors.generic");
  expect(routineErrorKey(null)).toBe("routines.errors.generic");
});

it.each([
  "DATE_OUT_OF_RANGE",
  "MARK_DATE_NOT_DUE",
  "MARK_DATE_OUT_OF_RANGE",
  "MARK_DONE_BY_INVALID",
  "SKIP_REASON_TOO_LONG",
  "WEEK_TARGET_REACHED",
])("SHOULD map the mark code %s to its message (spec 174)", (code) => {
  expect(routineErrorKey(new RoutineRefused(code))).toBe(
    `routines.errors.${code}`,
  );
});

it.each([
  "ROTATION_MEMBER_DUPLICATED",
  "ROTATION_MEMBER_NOT_MEMBER",
  "ROTATION_MEMBERS_COUNT",
  "ROTATION_NOT_ALLOWED",
  "ROTATION_START_INVALID",
  "ROTATION_UNIT_INVALID",
  "ROTATION_WITH_ASSIGNEES",
])("SHOULD map the rotation code %s to its message (spec 175)", (code) => {
  expect(routineErrorKey(new RoutineRefused(code))).toBe(
    `routines.errors.${code}`,
  );
});

it.each([
  "TASK_ASSIGNEES_CHANGED",
  "WEEK_NOT_MONDAY",
  "WEEK_OUT_OF_RANGE",
  "WEIGHT_INVALID",
  "WEIGHT_NOT_ALLOWED",
])("SHOULD map the spec 176 code %s to its message", (code) => {
  expect(routineErrorKey(new RoutineRefused(code))).toBe(
    `routines.errors.${code}`,
  );
});

it.each([
  "DONE_ON_INVALID",
  "LAST_DONE_INVALID",
  "MARK_NOT_LATEST",
  "NOTE_NOT_ALLOWED",
  "NOTE_TOO_LONG",
  "ROOM_LIMIT",
  "ROOM_NAME_TAKEN",
  "ROOM_NOT_IN_OWNER",
  "ROOM_ORDER_INVALID",
  "ROTATION_UNIT_NOT_ALLOWED",
  "SCHEDULE_MODE_NOT_ALLOWED",
])("SHOULD map the spec 185 code %s to its message", (code) => {
  expect(routineErrorCode(new RoutineRefused(code))).toBe(code);
  expect(routineErrorKey(new RoutineRefused(code))).toBe(
    `routines.errors.${code}`,
  );
});

it.each([
  "CONSUMPTION_ITEM_NOT_LINKED",
  "STOCK_ITEM_NOT_FOUND",
  "STOCK_ITEM_NOT_IN_OWNER",
  "STOCK_LINK_DUPLICATE",
  "STOCK_LINK_LIMIT",
  "STOCK_QUANTITY_INVALID",
])("SHOULD map the stock code %s to its message (spec 186)", (code) => {
  expect(routineErrorKey(new RoutineRefused(code))).toBe(
    `routines.errors.${code}`,
  );
});

it.each([
  "ROUTINE_ARCHIVED",
  "ROUTINE_LINK_NOT_ALLOWED",
  "TASK_NOT_IN_ROUTINE",
])(
  "SHOULD map the linked expenses code %s to its message (spec 187)",
  (code) => {
    expect(routineErrorKey(new RoutineRefused(code))).toBe(
      `routines.errors.${code}`,
    );
  },
);

it("SHOULD name the reason of a refused group AND ignore an unknown one (spec 187)", () => {
  expect(linkRefusalKey("TRANSFER")).toBe(
    "routines.linkExpenses.refusal.TRANSFER",
  );
  expect(linkRefusalKey("SYSTEM_ROW")).toBe(
    "routines.linkExpenses.refusal.SYSTEM_ROW",
  );
  expect(linkRefusalKey("NOPE")).toBeUndefined();
});

it.each([
  "EXPENSE_SOURCE_NOT_ALLOWED",
  "EXPENSE_CATEGORY_NOT_ALLOWED",
  "EXPENSE_PLAN_REMOVE_FIRST",
  "EXPENSE_PLAN_NOT_ALLOWED",
])("SHOULD map the expense plan code %s to its message (spec 188)", (code) => {
  expect(routineErrorKey(new RoutineRefused(code))).toBe(
    `routines.errors.${code}`,
  );
});

it("SHOULD say why a plan is not allowed from the reason of the refusal (spec 188)", () => {
  expect(
    routineErrorKey(
      new RoutineRefused("EXPENSE_PLAN_NOT_ALLOWED", {}, "WEEKDAYS"),
    ),
  ).toBe("routines.expensePlan.notAllowed.WEEKDAYS");
  expect(
    routineErrorKey(
      new RoutineRefused("EXPENSE_PLAN_NOT_ALLOWED", {}, "SOMETHING"),
    ),
  ).toBe("routines.errors.EXPENSE_PLAN_NOT_ALLOWED");
});

it.each([
  "NOT_ALLOWED_OWN_REQUEST",
  "NOT_ENOUGH_POINTS",
  "POINTS_DISABLED",
  "REDEMPTION_NOT_OPEN",
  "REWARD_ARCHIVED",
  "REWARD_LIMIT",
  "REWARD_NAME_TAKEN",
])("SHOULD map the points code %s to its message (spec 189)", (code) => {
  expect(routineErrorKey(new RoutineRefused(code))).toBe(
    `routines.errors.${code}`,
  );
});

it.each([
  "GOAL_DATE_NOT_ALLOWED",
  "GOAL_ENTRY_LIMIT",
  "GOAL_ENTRY_NOT_FOUND",
  "GOAL_FREQUENCY_NOT_ALLOWED",
  "GOAL_INVALID",
  "GOAL_NOT_SET",
  "GOAL_PERSONAL_ONLY",
  "GOAL_TASK_USE_ENTRIES",
  "OCCURRENCE_SKIPPED",
])("SHOULD map the spec 191 code %s to its message", (code) => {
  expect(routineErrorKey(new RoutineRefused(code))).toBe(
    `routines.errors.${code}`,
  );
});

it("SHOULD say to remove the goals first when moving a routine with goal tasks (spec 191)", () => {
  expect(
    routineErrorKey(
      new RoutineRefused("GOAL_PERSONAL_ONLY", { taskCount: 2 }, "MOVE"),
    ),
  ).toBe("routines.goal.moveBlocked");
});
