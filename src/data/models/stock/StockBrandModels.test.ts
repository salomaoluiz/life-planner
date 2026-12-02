import { parseBrandPrices, parseGroupSuggestions } from "./StockBrandModels";

describe("parseBrandPrices", () => {
  it("SHOULD map brands, markets, days and the cheapest flag", () => {
    const [brand] = parseBrandPrices({
      brands: [
        {
          brandId: "b1",
          cheapest: true,
          lastPurchaseDate: "2026-11-20",
          markets: [
            {
              latest: { date: "2026-11-20", unitPriceCents: 429 },
              marketId: "m1",
              marketName: "Mercado A",
              series: [{ date: "2026-11-20", unitPriceCents: 429 }],
            },
          ],
          series: [{ date: "2026-11-20", unitPriceCents: 429 }],
        },
      ],
    });

    expect(brand.cheapest).toBe(true);
    expect(brand.lastPurchaseDate).toEqual(new Date(2026, 10, 20));
    expect(brand.markets[0]).toMatchObject({
      latest: { unitPriceCents: 429 },
      marketName: "Mercado A",
    });
    expect(brand.series).toHaveLength(1);
  });

  it("SHOULD answer nothing for an empty payload", () => {
    expect(parseBrandPrices({})).toEqual([]);
  });
});

describe("parseGroupSuggestions", () => {
  it("SHOULD map groups, items and the quantities (nulls stay undefined)", () => {
    const [group] = parseGroupSuggestions({
      groups: [
        {
          idealQuantity: 4,
          items: [
            {
              id: "1",
              idealQuantity: null,
              minQuantity: 2,
              name: "Leite",
              quantity: 3,
              unit: "liter",
            },
          ],
          key: "k",
          minQuantity: 2,
          suggestedName: "Leite",
          sumIdealQuantity: null,
          sumMinQuantity: 4,
        },
      ],
    });

    expect(group).toMatchObject({
      idealQuantity: 4,
      key: "k",
      minQuantity: 2,
      suggestedName: "Leite",
      sumIdealQuantity: undefined,
      sumMinQuantity: 4,
    });
    expect(group.items[0]).toMatchObject({
      idealQuantity: undefined,
      minQuantity: 2,
      name: "Leite",
    });
  });

  it("SHOULD answer nothing for an empty payload", () => {
    expect(parseGroupSuggestions({})).toEqual([]);
  });
});

describe("missing collections", () => {
  it("SHOULD read an empty answer as no brands, no groups AND empty series", () => {
    expect(parseBrandPrices({})).toEqual([]);
    expect(parseGroupSuggestions({})).toEqual([]);

    const [brand] = parseBrandPrices({
      brands: [
        {
          brandId: "b1",
          markets: [
            {
              latest: { date: "2026-11-20", unitPriceCents: 1 },
              marketId: "m1",
              marketName: "A",
            },
          ],
        },
      ],
    });

    expect(brand.cheapest).toBe(false);
    expect(brand.series).toEqual([]);
    expect(brand.markets[0].series).toEqual([]);

    const [group] = parseGroupSuggestions({
      groups: [{ key: "k", suggestedName: "Leite" }],
    });

    expect(group.items).toEqual([]);
    expect(group.minQuantity).toBeUndefined();
  });
});
