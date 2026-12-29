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

it("SHOULD key the balance by family AND week (spec 176)", () => {
  expect(routineKeys.balance("f-1", "2026-12-21")).toEqual([
    "routines",
    "balance",
    "f-1",
    "2026-12-21",
  ]);
  expect(routineKeys.balances()).toEqual(["routines", "balance"]);
});
