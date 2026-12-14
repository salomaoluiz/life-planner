import {
  PackingItem,
  PackingQuantityMode,
} from "@domain/entities/travel/TripPackingEntities";

import {
  effectiveOf,
  groupPacking,
  packedByText,
  packedInScope,
  previewApply,
  tabCount,
  unpackScopeOf,
  whoseOf,
  withPackedOverlay,
} from "./packingModel";

function item(overrides: Partial<PackingItem> = {}): PackingItem {
  return {
    category: "Clothes",
    categoryKey: "clothes",
    id: "p-1",
    name: "Socks",
    quantityMode: PackingQuantityMode.NONE,
    toBuy: false,
    ...overrides,
  };
}

const categories = [
  { key: "clothes", name: "Clothes", packed: 1, preset: "CLOTHES", total: 2 },
  { key: "toiletries", name: "Toiletries", packed: 0, total: 1 },
];
const items = [
  item({ id: "a", packedAt: "2026-12-05T10:00:00.000Z", travelerId: "tr-1" }),
  item({ id: "b", name: "Belt" }),
  item({
    category: "Toiletries",
    categoryKey: "toiletries",
    id: "c",
    toBuy: true,
  }),
];

describe("packingModel", () => {
  it("SHOULD compute the effective quantity of each mode", () => {
    const perDay = {
      quantity: 1,
      quantityMax: 7,
      quantityMode: PackingQuantityMode.PER_DAY,
    };

    expect(effectiveOf(perDay, 15)).toBe(7);
    expect(effectiveOf(perDay, 4)).toBe(4);
    expect(effectiveOf({ ...perDay, quantityMax: undefined }, 4)).toBe(4);
    expect(
      effectiveOf(
        {
          quantity: 15,
          quantityMax: undefined,
          quantityMode: PackingQuantityMode.FIXED,
        },
        4,
      ),
    ).toBe(15);
    expect(effectiveOf(item(), 4)).toBeUndefined();
    expect(effectiveOf({ ...perDay, quantity: undefined }, 4)).toBeUndefined();
  });
  it("SHOULD group by the server category order AND hide a category with nothing in the filter", () => {
    const missing = groupPacking(items, categories, "missing", "all");

    expect(missing.map((group) => group.key)).toEqual([
      "clothes",
      "toiletries",
    ]);
    expect(missing[0]).toMatchObject({ packed: 1, total: 2 });
    expect(missing[0].items.map((row) => row.id)).toEqual(["b"]);
    expect(
      groupPacking(items, categories, "packed", "all").map(
        (group) => group.key,
      ),
    ).toEqual(["clothes"]);
    expect(groupPacking(items, categories, "all", "toBuy")).toHaveLength(1);
    expect(
      groupPacking(items, categories, "all", "shared")[0].items,
    ).toHaveLength(1);
    expect(groupPacking(items, categories, "all", "tr-1")[0].items[0].id).toBe(
      "a",
    );
  });
  it("SHOULD count the rows of a tab for a person", () => {
    expect(tabCount(items, "missing", "all")).toBe(2);
    expect(tabCount(items, "all", "tr-1")).toBe(1);
    expect(tabCount(items, "packed", "shared")).toBe(0);
  });
  it("SHOULD map the person filter to the scope of a repack AND count what it unticks", () => {
    expect(unpackScopeOf("all")).toEqual({ scope: "ALL" });
    expect(unpackScopeOf("toBuy")).toEqual({ scope: "ALL" });
    expect(unpackScopeOf("shared")).toEqual({ scope: "SHARED" });
    expect(unpackScopeOf("tr-1")).toEqual({
      scope: "TRAVELER",
      travelerId: "tr-1",
    });
    expect(packedInScope(items, "all")).toBe(1);
    expect(packedInScope(items, "tr-1")).toBe(1);
    expect(packedInScope(items, "shared")).toBe(0);
    expect(packedInScope(items, "tr-9")).toBe(0);
  });
  it("SHOULD overlay a tick AND an untick without touching the other rows", () => {
    const result = withPackedOverlay(items, { a: false, b: true }, "u-1");

    expect(result[0].packedAt).toBeUndefined();
    expect(result[1]).toMatchObject({ packedBy: "u-1" });
    expect(result[1].packedAt).toBeDefined();
    expect(result[2]).toBe(items[2]);
  });
  it("SHOULD name the traveler of a row AND who packed it", () => {
    const lookups = {
      travelers: [
        { id: "tr-1", isMe: true, kind: "MEMBER" as const, name: "Ana" },
      ],
      users: [{ id: "u-9", name: "Maria" }],
    };

    expect(whoseOf(items[0], lookups)?.name).toBe("Ana");
    expect(whoseOf(items[1], lookups)).toBeUndefined();
    expect(whoseOf(items[1], undefined)).toBeUndefined();
    expect(
      packedByText(
        { packedAt: "2026-12-05T10:00:00.000Z", packedBy: "u-1" },
        lookups,
        "u-1",
        "2026-12-08",
        "en-US",
      ),
    ).toMatchObject({ key: "packedByYou" });
    expect(
      packedByText(
        { packedAt: "2026-12-05T10:00:00.000Z", packedBy: "u-9" },
        lookups,
        "u-1",
        "2026-12-08",
        "en-US",
      ),
    ).toMatchObject({ key: "packedBy", params: { name: "Maria" } });
    expect(
      packedByText(
        { packedAt: undefined, packedBy: "zz" },
        undefined,
        "u-1",
        "2026-12-08",
        "en-US",
      ),
    ).toMatchObject({ params: { date: "", name: "" } });
  });
  it("SHOULD preview an apply with the same duplicate rule as the server", () => {
    const source = [
      {
        category: "Clothes",
        name: "Socks",
        perTraveler: false,
        quantityMode: PackingQuantityMode.NONE,
      },
      {
        category: "Higiene",
        name: "Brush",
        perTraveler: true,
        quantityMode: PackingQuantityMode.NONE,
      },
      {
        category: "Higiene",
        name: "Brush",
        perTraveler: true,
        quantityMode: PackingQuantityMode.NONE,
      },
    ];
    const preview = previewApply(
      [source],
      [{ id: "tr-1" }, { id: "tr-2" }],
      items,
      "tr-1",
    );

    // Socks for tr-1 already exists; Brush becomes one per traveler and the second source row repeats both.
    expect(preview).toMatchObject({ created: 2, skipped: 3 });
    expect(preview.categories).toEqual([
      { count: 2, first: ["Brush", "Brush"], more: 0, name: "Higiene" },
    ]);
    expect(previewApply([source], [], [], undefined).created).toBe(1);
  });
  it("SHOULD cut the names of a category preview", () => {
    const many = Array.from({ length: 6 }, (_, index) => ({
      category: "X",
      name: `n${index}`,
      perTraveler: false,
      quantityMode: PackingQuantityMode.NONE,
    }));

    expect(previewApply([many], [], [], undefined).categories[0]).toMatchObject(
      {
        count: 6,
        more: 2,
      },
    );
  });
});
