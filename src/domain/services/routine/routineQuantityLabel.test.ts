import {
  routineDisplay,
  routineQuantityLabel,
  toStorageQuantity,
} from "./routineQuantityLabel";

describe("routineQuantityLabel", () => {
  it.each([
    [0.2, "kilogram", "200 g"],
    [0.05, "liter", "50 mL"],
    [1.2, "kilogram", "1.2 kg"],
    [1, "liter", "1 L"],
    [3, "unit", "3 un"],
  ] as const)("SHOULD label %p %s as %p", (quantity, unit, expected) => {
    expect(routineQuantityLabel(quantity, unit, "en-US")).toBe(expected);
  });

  it("SHOULD use the decimal comma in pt-BR", () => {
    expect(routineQuantityLabel(1.2, "kilogram", "pt-BR")).toBe("1,2 kg");
  });

  it("SHOULD give the display unit apart", () => {
    expect(routineDisplay(0.25, "liter")).toEqual({ amount: 250, unit: "mL" });
  });
});

describe("toStorageQuantity", () => {
  it.each([
    ["200", "kilogram", "g", 0.2],
    ["1,5", "kilogram", "kg", 1.5],
    ["1.5", "liter", "L", 1.5],
    ["50", "liter", "mL", 0.05],
    ["3", "unit", "un", 3],
    [" 200 ", "kilogram", "g", 0.2],
  ] as const)(
    "SHOULD turn %p typed in %s/%s into %p",
    (text, unit, display, expected) => {
      expect(toStorageQuantity(text, unit, display)).toBe(expected);
    },
  );

  it.each(["", "abc", "-1", "1,2,3"])("SHOULD answer NaN for %p", (text) => {
    expect(toStorageQuantity(text, "kilogram", "g")).toBeNaN();
  });
});
