import { routineKeys } from "./routineKeys";

it("SHOULD keep every key under the routines root", () => {
  expect(routineKeys.all()).toEqual(["routines"]);
  expect(routineKeys.detail("r")).toEqual(["routines", "detail", "r"]);
  expect(routineKeys.list("o", true)).toEqual([
    "routines",
    "list",
    "o",
    "true",
  ]);
});

it("SHOULD key the day by date AND owner, with defaults (spec 174)", () => {
  expect(routineKeys.day()).toEqual(["routines", "day", "today", "all"]);
  expect(routineKeys.day("2026-12-22", "o-1")).toEqual([
    "routines",
    "day",
    "2026-12-22",
    "o-1",
  ]);
  expect(routineKeys.days()).toEqual(["routines", "day"]);
});

it("SHOULD key the week read by Monday AND owner (spec 178)", () => {
  expect(routineKeys.week()).toEqual(["routines", "week", "current", "all"]);
  expect(routineKeys.week("2026-12-21", "o-1")).toEqual([
    "routines",
    "week",
    "2026-12-21",
    "o-1",
  ]);
  expect(routineKeys.weeks()).toEqual(["routines", "week"]);
});

it("SHOULD key the balance by family AND week (spec 176)", () => {
  expect(routineKeys.balance("f-1", "2026-12-21")).toEqual([
    "routines",
    "balance",
    "f-1",
    "2026-12-21",
  ]);
  expect(routineKeys.balances()).toEqual(["routines", "balance"]);
});

it("SHOULD key the notices modal by routine AND the today preview (spec 180)", () => {
  expect(routineKeys.notices("r-1")).toEqual(["routines", "notices", "r-1"]);
  expect(routineKeys.noticesToday()).toEqual(["routines", "notices-today"]);
});

it("SHOULD key the Home card by owner filter under the routines root (spec 181)", () => {
  expect(routineKeys.home("ALL")).toEqual(["routines", "home", "ALL"]);
  expect(routineKeys.homes()).toEqual(["routines", "home"]);
});

it("SHOULD key the task history by task, month AND period (spec 182)", () => {
  expect(routineKeys.taskHistory("t-1", undefined, "30D")).toEqual([
    "routines",
    "task-history",
    "t-1",
    "current",
    "30D",
  ]);
  expect(routineKeys.taskHistory("t-1", "2026-11", "90D")).toEqual([
    "routines",
    "task-history",
    "t-1",
    "2026-11",
    "90D",
  ]);
  expect(routineKeys.taskHistories("t-1")).toEqual([
    "routines",
    "task-history",
    "t-1",
  ]);
});

it("SHOULD key the report by period, start AND owner, with the defaults (spec 183)", () => {
  expect(routineKeys.report("WEEK", undefined, undefined)).toEqual([
    "routines",
    "report",
    "WEEK",
    "current",
    "ALL",
  ]);
  expect(routineKeys.report("MONTH", "2026-11-01", "f-1")).toEqual([
    "routines",
    "report",
    "MONTH",
    "2026-11-01",
    "f-1",
  ]);
  expect(
    routineKeys.personReport("u-1", "MONTH", "2026-11-01", "f-1", "MISSED"),
  ).toEqual([
    "routines",
    "report",
    "person",
    "u-1",
    "MONTH",
    "2026-11-01",
    "f-1",
    "MISSED",
  ]);
  expect(
    routineKeys.personReport("u-1", "WEEK", undefined, undefined, undefined),
  ).toEqual([
    "routines",
    "report",
    "person",
    "u-1",
    "WEEK",
    "current",
    "ALL",
    "ALL",
  ]);
});

it("SHOULD build the linked expenses keys under the routines root (spec 187)", () => {
  expect(routineKeys.expenses("r-1", "2026-12")).toEqual([
    "routines",
    "expenses",
    "r-1",
    "2026-12",
  ]);
  expect(routineKeys.expensesOf("r-1")).toEqual([
    "routines",
    "expenses",
    "r-1",
  ]);
  expect(routineKeys.expensesAll()).toEqual(["routines", "expenses"]);
  expect(
    routineKeys.expenseCandidates("r-1", "vet", "2026-09-29", "2026-12-28"),
  ).toEqual([
    "routines",
    "expense-candidates",
    "r-1",
    "vet",
    "2026-09-29",
    "2026-12-28",
  ]);
  expect(routineKeys.expenseCandidatesOf("r-1")).toEqual([
    "routines",
    "expense-candidates",
    "r-1",
  ]);
});

it("SHOULD nest every month of a routine under its prefix AND under the feature prefix", () => {
  const key = routineKeys.expenses("r-1", "2026-11");

  expect(key.slice(0, 3)).toEqual(routineKeys.expensesOf("r-1"));
  expect(key.slice(0, 2)).toEqual(routineKeys.expensesAll());
  expect(
    routineKeys.expenseCandidates("r-1", "", "a", "b").slice(0, 3),
  ).toEqual(routineKeys.expenseCandidatesOf("r-1"));
});

it("SHOULD nest the points of a family AND every ledger month under the points prefixes (spec 189)", () => {
  expect(routineKeys.points("f-1")).toEqual(["routines", "points", "f-1"]);
  expect(routineKeys.points("f-1").slice(0, 2)).toEqual(
    routineKeys.pointsAll(),
  );
  expect(routineKeys.pointsLedger("f-1", "2026-12")).toEqual([
    "routines",
    "points-ledger",
    "f-1",
    "2026-12",
  ]);
  expect(routineKeys.pointsLedger("f-1", undefined)[3]).toBe("current");
  expect(routineKeys.pointsLedger("f-1", "2026-12").slice(0, 2)).toEqual(
    routineKeys.pointsLedgers(),
  );
});
