import RoutineStockModel, { list, toQuantity } from "./RoutineStockModel";

describe("RoutineStockModel defaults (spec 186)", () => {
  it("SHOULD read a row with no fields without crashing", () => {
    expect(RoutineStockModel.toCleared([{}])).toEqual([
      { itemName: "", taskId: "", taskName: "" },
    ]);
    expect(RoutineStockModel.toConsumption([{}])).toEqual([
      {
        consumed: 0,
        description: "",
        fromExpiredLot: false,
        itemId: "",
        outOfStock: false,
        remaining: 0,
        requested: 0,
        unit: "unit",
      },
    ]);
    expect(RoutineStockModel.toRestored([{}])).toEqual([
      { description: "", itemId: "", quantity: 0, unit: "unit" },
    ]);
    expect(RoutineStockModel.toLinks([{}])).toEqual([
      {
        description: "",
        forecastEmptyDate: null,
        itemId: "",
        quantity: 0,
        state: "OK",
        stockQuantity: 0,
        timesLeft: 0,
        unit: "unit",
      },
    ]);
    expect(
      RoutineStockModel.toLinksLite([{ state: "LOW", timesLeft: "x" }]),
    ).toEqual([expect.objectContaining({ state: "LOW", timesLeft: 0 })]);
    expect(RoutineStockModel.toHomeLinks([{ state: "OUT" }, {}])).toEqual([
      { itemId: "", state: "OUT" },
    ]);
  });

  it("SHOULD keep a known skip, the forecast date AND read numbers AND strings as quantities", () => {
    expect(
      RoutineStockModel.toConsumption([{ skipped: "USER", unit: "liter" }])[0],
    ).toEqual(expect.objectContaining({ skipped: "USER", unit: "liter" }));
    expect(
      RoutineStockModel.toLinks([{ forecastEmptyDate: "2027-01-01" }])[0]
        .forecastEmptyDate,
    ).toBe("2027-01-01");
    expect(toQuantity("0.200")).toBe(0.2);
    expect(toQuantity(0.5)).toBe(0.5);
    expect(toQuantity("abc")).toBe(0);
    expect(toQuantity(undefined)).toBe(0);
    expect(list("x")).toEqual([]);
    expect(RoutineStockModel.toMode("ASK")).toBe("ASK");
    expect(RoutineStockModel.toMode("x")).toBe("AUTO");
  });
});
