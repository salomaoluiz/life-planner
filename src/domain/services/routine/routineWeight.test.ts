import {
  isValidWeight,
  ROUTINE_WEIGHT,
  ROUTINE_WEIGHTS,
} from "./routineWeight";

describe("routineWeight", () => {
  it("SHOULD list the weights 1 to 5 with the default 2", () => {
    expect(ROUTINE_WEIGHTS).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_WEIGHT).toEqual({ DEFAULT: 2, MAX: 5, MIN: 1 });
  });

  it.each([1, 2, 3, 4, 5])("SHOULD accept %s", (value) => {
    expect(isValidWeight(value)).toBe(true);
  });

  it.each([0, 6, 2.5, NaN, -1])("SHOULD refuse %s", (value) => {
    expect(isValidWeight(value)).toBe(false);
  });
});
