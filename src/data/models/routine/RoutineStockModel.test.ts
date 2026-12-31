import RoutineStockModel, { toQuantity } from "./RoutineStockModel";

describe("toQuantity", () => {
  it.each([
    ["0.200", 0.2],
    [0.2, 0.2],
    ["1000000.000", 1000000],
    ["", 0],
    ["abc", 0],
    [null, 0],
    [undefined, 0],
    [Number.NaN, 0],
  ])("SHOULD read %p as %p", (value, expected) => {
    expect(toQuantity(value)).toBe(expected);
  });
});

describe("links", () => {
  it("SHOULD tolerate an unknown state AND unit AND a missing list", () => {
    expect(
      RoutineStockModel.toLinksLite([
        { itemId: "i-1", quantity: "1", state: "WEIRD", unit: "gram" },
      ]),
    ).toEqual([
      {
        description: "",
        itemId: "i-1",
        quantity: 1,
        state: "OK",
        stockQuantity: 0,
        timesLeft: 0,
        unit: "unit",
      },
    ]);
    expect(RoutineStockModel.toLinks(undefined)).toEqual([]);
    expect(RoutineStockModel.toLinks("x")).toEqual([]);
  });

  it("SHOULD keep a paused link with its stock in the item unit", () => {
    expect(
      RoutineStockModel.toLinks([
        {
          description: "Milk",
          forecastEmptyDate: null,
          itemId: "i-2",
          quantity: "0.500",
          state: "PAUSED",
          stockQuantity: "3.000",
          timesLeft: 0,
          unit: "liter",
        },
      ])[0],
    ).toMatchObject({ state: "PAUSED", stockQuantity: 3, unit: "liter" });
  });

  it("SHOULD keep only the low or out links of the Home", () => {
    expect(
      RoutineStockModel.toHomeLinks([
        { itemId: "a", state: "LOW" },
        { itemId: "b", state: "OUT" },
        { itemId: "c", state: "OK" },
      ]),
    ).toEqual([
      { itemId: "a", state: "LOW" },
      { itemId: "b", state: "OUT" },
    ]);
  });

  it.each([
    ["ASK", "ASK"],
    ["AUTO", "AUTO"],
    ["OTHER", "AUTO"],
    [undefined, "AUTO"],
  ])("SHOULD read the mode %p as %p", (value, expected) => {
    expect(RoutineStockModel.toMode(value)).toBe(expected);
  });
});

describe("consumption", () => {
  it("SHOULD read the entries in order with the quantities as numbers", () => {
    expect(
      RoutineStockModel.toConsumption([
        {
          consumed: "0.200",
          description: "Dog food",
          fromExpiredLot: true,
          itemId: "i-1",
          outOfStock: false,
          remaining: "1.000",
          requested: "0.200",
          unit: "kilogram",
        },
        {
          consumed: "0.000",
          description: "Soap",
          fromExpiredLot: false,
          itemId: "i-2",
          outOfStock: false,
          remaining: "2.000",
          requested: "1.000",
          skipped: "USER",
          unit: "unit",
        },
        { itemId: "i-3", skipped: "SOMETHING" },
      ]),
    ).toEqual([
      {
        consumed: 0.2,
        description: "Dog food",
        fromExpiredLot: true,
        itemId: "i-1",
        outOfStock: false,
        remaining: 1,
        requested: 0.2,
        unit: "kilogram",
      },
      {
        consumed: 0,
        description: "Soap",
        fromExpiredLot: false,
        itemId: "i-2",
        outOfStock: false,
        remaining: 2,
        requested: 1,
        skipped: "USER",
        unit: "unit",
      },
      {
        consumed: 0,
        description: "",
        fromExpiredLot: false,
        itemId: "i-3",
        outOfStock: false,
        remaining: 0,
        requested: 0,
        unit: "unit",
      },
    ]);
  });

  it("SHOULD read nothing as an empty list", () => {
    expect(RoutineStockModel.toConsumption(undefined)).toEqual([]);
  });

  it("SHOULD read what a revert put back", () => {
    expect(
      RoutineStockModel.toRestored([
        {
          description: "Dog food",
          itemId: "i-1",
          quantity: "0.200",
          unit: "kilogram",
        },
      ]),
    ).toEqual([
      {
        description: "Dog food",
        itemId: "i-1",
        quantity: 0.2,
        unit: "kilogram",
      },
    ]);
  });

  it("SHOULD read the links cleared by an owner move", () => {
    expect(
      RoutineStockModel.toCleared([
        { itemName: "Dog food", taskId: "t-1", taskName: "Feed Mel" },
      ]),
    ).toEqual([{ itemName: "Dog food", taskId: "t-1", taskName: "Feed Mel" }]);
    expect(RoutineStockModel.toCleared(undefined)).toEqual([]);
  });
});
