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
