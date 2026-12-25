import { RoutineStockLink } from "@domain/entities/routine/RoutineStockEntities";

import { askCards, toConsumptionBody } from "./markStockModel";

function link(overrides: Partial<RoutineStockLink> = {}): RoutineStockLink {
  return {
    description: "Disinfectant",
    forecastEmptyDate: null,
    itemId: "item-1",
    quantity: 0.05,
    state: "OK",
    stockQuantity: 1,
    timesLeft: 20,
    unit: "liter",
    ...overrides,
  };
}

describe("askCards", () => {
  it("SHOULD start at the quantity of the link in g or mL", () => {
    const [card] = askCards([link()], {}, "en-US");

    expect(card).toEqual(
      expect.objectContaining({
        badgeKey: "ok",
        skipped: false,
        text: "50",
        unitLabel: "mL",
      }),
    );
    expect(card.line).toEqual({ kind: "inStock", stock: "1 L", times: 20 });
  });

  it("SHOULD say the shopping list for an item that ran out AND review for a paused one", () => {
    const [out, paused] = askCards(
      [
        link({ state: "OUT", stockQuantity: 0 }),
        link({ itemId: "item-2", state: "PAUSED" }),
      ],
      {},
      "en-US",
    );

    expect(out.badgeKey).toBe("out");
    expect(out.line).toEqual({ kind: "list", stock: "0 mL" });
    expect(paused.badgeKey).toBe("review");
    expect(paused.line).toEqual({ kind: "paused" });
  });

  it("SHOULD show what the user typed AND the skipped state", () => {
    const [card] = askCards(
      [link()],
      { "item-1": { skipped: true, text: "30" } },
      "en-US",
    );

    expect(card).toEqual(
      expect.objectContaining({ skipped: true, text: "30" }),
    );
  });
});

describe("toConsumptionBody", () => {
  it("SHOULD send only the item ids WHEN nothing was changed", () => {
    expect(toConsumptionBody([link()], {})).toEqual({
      input: [{ itemId: "item-1" }],
      invalid: false,
    });
  });

  it("SHOULD send an edited quantity in the unit of the item (30 mL = 0.030 L)", () => {
    expect(toConsumptionBody([link()], { "item-1": { text: "30" } })).toEqual({
      input: [{ itemId: "item-1", quantity: 0.03 }],
      invalid: false,
    });
  });

  it("SHOULD send skip AND no quantity for a skipped item", () => {
    expect(
      toConsumptionBody([link()], { "item-1": { skipped: true, text: "30" } }),
    ).toEqual({ input: [{ itemId: "item-1", skip: true }], invalid: false });
  });

  it("SHOULD flag a quantity the API would refuse", () => {
    expect(
      toConsumptionBody([link()], { "item-1": { text: "0" } }).invalid,
    ).toBe(true);
    expect(
      toConsumptionBody([link()], { "item-1": { text: "abc" } }).invalid,
    ).toBe(true);
  });

  it("SHOULD still confirm WHEN every item is skipped", () => {
    expect(
      toConsumptionBody([link(), link({ itemId: "item-2" })], {
        "item-1": { skipped: true },
        "item-2": { skipped: true },
      }).input,
    ).toEqual([
      { itemId: "item-1", skip: true },
      { itemId: "item-2", skip: true },
    ]);
  });
});
