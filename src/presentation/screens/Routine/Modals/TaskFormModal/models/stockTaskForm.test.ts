import {
  canAddLink,
  daysUntil,
  earliestForecast,
  linkError,
  linkFromItem,
  linkHint,
  linkQuantity,
  linksFromTask,
  resolveLink,
  StockFormLink,
  toStockInputs,
} from "./stockTaskForm";

function link(overrides: Partial<StockFormLink> = {}): StockFormLink {
  return {
    description: "Dog food",
    displayUnit: "g",
    forecastEmptyDate: null,
    itemId: "item-1",
    paused: false,
    quantityText: "200",
    stockQuantity: 1.2,
    unit: "kilogram",
    ...overrides,
  };
}

describe("quantities", () => {
  it("SHOULD read the typed quantity in the unit of the item", () => {
    expect(linkQuantity(link())).toBe(0.2);
    expect(linkQuantity(link({ displayUnit: "kg", quantityText: "1,5" }))).toBe(
      1.5,
    );
    expect(
      linkQuantity(
        link({ displayUnit: "un", quantityText: "3", unit: "unit" }),
      ),
    ).toBe(3);
  });

  it("SHOULD refuse zero, text, too many decimals AND a fraction of a unit", () => {
    expect(linkError(link())).toBeUndefined();
    expect(linkError(link({ quantityText: "0" }))).toBe("REQUIRED");
    expect(linkError(link({ quantityText: "" }))).toBe("REQUIRED");
    expect(linkError(link({ quantityText: "abc" }))).toBe("REQUIRED");
    expect(
      linkError(link({ displayUnit: "un", quantityText: "1.5", unit: "unit" })),
    ).toBe("WHOLE");
  });

  it("SHOULD send every link as an id AND a quantity", () => {
    expect(
      toStockInputs([link(), link({ itemId: "item-2", quantityText: "50" })]),
    ).toEqual([
      { itemId: "item-1", quantity: 0.2 },
      { itemId: "item-2", quantity: 0.05 },
    ]);
  });
});

describe("hint", () => {
  it("SHOULD say the stock AND how many times it lasts at the typed quantity", () => {
    expect(linkHint(link(), "en-US")).toEqual({
      paused: false,
      stock: "1.2 kg",
      times: 6,
    });
    expect(linkHint(link({ quantityText: "600" }), "en-US").times).toBe(2);
  });
});

describe("links", () => {
  it("SHOULD start a new link at 100 g or mL, or at one unit", () => {
    expect(
      linkFromItem({
        description: "Dog food",
        id: "item-1",
        quantity: 1.2,
        unit: "kilogram",
      }),
    ).toEqual(
      expect.objectContaining({
        displayUnit: "g",
        paused: false,
        quantityText: "100",
      }),
    );
    expect(
      linkFromItem({
        description: "Sponge",
        id: "i",
        quantity: 5,
        unit: "unit",
      }),
    ).toEqual(
      expect.objectContaining({ displayUnit: "un", quantityText: "1" }),
    );
  });

  it("SHOULD show a stored quantity in its display unit AND mark a paused link", () => {
    const [first, second] = linksFromTask([
      {
        description: "Dog food",
        forecastEmptyDate: "2026-12-30",
        itemId: "item-1",
        quantity: 1.5,
        state: "OK",
        stockQuantity: 3,
        timesLeft: 2,
        unit: "kilogram",
      },
      {
        description: "Soap",
        forecastEmptyDate: null,
        itemId: "item-2",
        quantity: 0.05,
        state: "PAUSED",
        stockQuantity: 2,
        timesLeft: 0,
        unit: "liter",
      },
    ]);

    expect(first).toEqual(
      expect.objectContaining({ displayUnit: "kg", quantityText: "1.5" }),
    );
    expect(second).toEqual(
      expect.objectContaining({
        displayUnit: "mL",
        paused: true,
        quantityText: "50",
      }),
    );
  });

  it("SHOULD give a paused link the unit the item has now AND leave the others alone", () => {
    const paused = link({ paused: true, quantityText: "5" });
    const item = {
      description: "Dog food",
      id: "item-1",
      quantity: 4,
      unit: "unit" as const,
    };

    expect(resolveLink(paused, item)).toEqual(
      expect.objectContaining({
        displayUnit: "un",
        stockQuantity: 4,
        unit: "unit",
      }),
    );
    expect(resolveLink(paused, undefined)).toBe(paused);
    expect(resolveLink(link(), item)).toEqual(link());
  });

  it("SHOULD allow five links at most", () => {
    expect(canAddLink([link(), link(), link(), link()])).toBe(true);
    expect(canAddLink([link(), link(), link(), link(), link()])).toBe(false);
  });
});

describe("forecast", () => {
  it("SHOULD pick the item that runs out first AND ignore paused and undated links", () => {
    const first = earliestForecast([
      link({ forecastEmptyDate: "2026-12-30" }),
      link({ description: "Soap", forecastEmptyDate: "2026-12-27" }),
      link({
        description: "Old",
        forecastEmptyDate: "2026-12-20",
        paused: true,
      }),
      link({ description: "New" }),
    ]);

    expect(first).toEqual({ date: "2026-12-27", description: "Soap" });
    expect(earliestForecast([link()])).toBeNull();
  });

  it("SHOULD count the days from today", () => {
    expect(daysUntil("2026-12-30", "2026-12-24")).toBe(6);
    expect(daysUntil("2027-01-02", "2026-12-31")).toBe(2);
  });
});
