import { expensePalette } from "./expenseAppearance";

describe("expensePalette", () => {
  it("SHOULD return the dark palette WHEN dark AND the light one otherwise", () => {
    expect(expensePalette(true).plannedAmount).toBe("#7A8497");
    expect(expensePalette(false)).not.toBe(expensePalette(true));
  });
});
