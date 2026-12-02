import StockLotModel from "./StockLotModel";

describe("StockLotModel", () => {
  it("SHOULD read every optional field of a lot with a brand", () => {
    const lot = StockLotModel.fromJSON({
      brandId: "brand-1",
      currency: "BRL",
      effectiveExpiration: "2026-12-10",
      expirationDate: "2026-12-12",
      expirationStatus: "OK",
      id: "lot-1",
      leftoverDismissed: true,
      leftoverQuantity: 2,
      openedAt: "2026-12-01",
      purchaseDate: "2026-11-20",
      quantity: 3,
      unitPriceCents: 429,
    });

    expect(lot).toMatchObject({
      brandId: "brand-1",
      currency: "BRL",
      id: "lot-1",
      leftoverDismissed: true,
      leftoverQuantity: 2,
      quantity: 3,
      unitPriceCents: 429,
    });
    expect(lot.expirationDate).toBeInstanceOf(Date);
    expect(lot.openedAt).toBeInstanceOf(Date);
  });

  it("SHOULD leave the optional fields undefined WHEN the payload has none", () => {
    const lot = StockLotModel.fromJSON({
      expirationStatus: "NONE",
      id: "lot-2",
      quantity: 1,
    });

    expect(lot).toMatchObject({ leftoverDismissed: false });
    expect(lot.brandId).toBeUndefined();
    expect(lot.currency).toBeUndefined();
    expect(lot.leftoverQuantity).toBeUndefined();
    expect(lot.unitPriceCents).toBeUndefined();
    expect(lot.expirationDate).toBeUndefined();
  });
});
