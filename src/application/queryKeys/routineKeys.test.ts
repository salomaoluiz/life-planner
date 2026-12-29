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
