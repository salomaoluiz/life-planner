import { linkQuantityError, routineStockState } from "./routineStockState";

function item(
  quantity: number,
  extra: { minQuantity?: number; unit?: string } = {},
) {
  return {
    quantity,
    unit: extra.unit ?? "kilogram",
    ...(extra.minQuantity === undefined
      ? {}
      : { minQuantity: extra.minQuantity }),
  };
}

describe("routineStockState (mirror of the API table)", () => {
  it.each([
    ["plenty", 1.2, undefined, "OK", 6],
    ["two times left", 0.5, undefined, "LOW", 2],
    ["at the minimum", 3, 3, "LOW", 15],
    ["empty", 0, undefined, "OUT", 0],
    ["exactly three times", 0.6, undefined, "OK", 3],
    ["minimum zero never triggers", 5, 0, "OK", 25],
  ])("SHOULD answer %s", (_name, quantity, minQuantity, state, timesLeft) => {
    expect(
      routineStockState({
        item: item(quantity, { minQuantity }),
        linkQuantity: 0.2,
        linkUnit: "kilogram",
      }),
    ).toEqual({ state, timesLeft });
  });

  it("SHOULD pause the link when the unit changed", () => {
    expect(
      routineStockState({
        item: item(9, { unit: "liter" }),
        linkQuantity: 0.2,
        linkUnit: "kilogram",
      }),
    ).toEqual({ state: "PAUSED", timesLeft: 0 });
  });

  it("SHOULD let OUT win over LOW", () => {
    expect(
      routineStockState({
        item: item(0, { minQuantity: 2 }),
        linkQuantity: 1,
        linkUnit: "kilogram",
      }).state,
    ).toBe("OUT");
  });
});

describe("linkQuantityError", () => {
  it.each([
    ["kilogram", 0.2, undefined],
    ["kilogram", 0.001, undefined],
    ["unit", 3, undefined],
    ["liter", 1_000_000, undefined],
    ["kilogram", 0, "REQUIRED"],
    ["kilogram", -1, "REQUIRED"],
    ["kilogram", Number.NaN, "REQUIRED"],
    ["kilogram", 1_000_001, "TOO_LARGE"],
    ["unit", 1.5, "WHOLE"],
    ["liter", 0.0001, "DECIMALS"],
  ] as const)("SHOULD check %s %p as %p", (unit, quantity, expected) => {
    expect(linkQuantityError(unit, quantity)).toBe(expected);
  });
});
