import {
  PurchaseRowByCodeEntity,
  PurchaseRowStates,
} from "@domain/entities/stock/PurchaseEntity";
import { StockUnits } from "@domain/entities/stock/StockEntity";

import { lineTotalOf, scanSheetFromResult } from "./ScanSheetUIModel";

function result(
  row: Partial<PurchaseRowByCodeEntity["row"]> = {},
  extra: Partial<PurchaseRowByCodeEntity> = {},
): PurchaseRowByCodeEntity {
  return {
    rescanned: false,
    row: {
      checkedAt: "2026-12-02T10:00:00.000Z",
      description: "Leite integral 1 L",
      id: "row-1",
      quantity: 1,
      state: PurchaseRowStates.IN_CART,
      unit: StockUnits.UNIT,
      unknownPrice: false,
      ...row,
    },
    source: "ITEM",
    ...extra,
  };
}

it("SHOULD start a stock item with quantity 1 AND its last price per unit (FR 3)", () => {
  const model = scanSheetFromResult(
    result({
      itemId: "item-1",
      lastPrice: { date: "2026-11-12", unitPriceCents: 489 },
    }),
  );

  expect(model.sheet).toMatchObject({
    isNew: false,
    priceCents: 489,
    priceInput: "UNIT",
    quantity: "1",
    rowId: "row-1",
  });
  expect(model.lastPrice).toEqual({ cents: 489, date: "2026-11-12" });
  expect(model.showName).toBe(false);
  expect(model.sourceKey).toBe("sourceItem");
  expect(model.rescanCount).toBeUndefined();
});

it("SHOULD keep the typed price, expiration AND count of a re-scan (FR 9)", () => {
  const model = scanSheetFromResult(
    result(
      {
        expirationDate: "2026-12-20",
        itemId: "item-1",
        listRowId: "list-row-1",
        quantity: 3,
        unitPriceCents: 479,
      },
      { rescanned: true },
    ),
  );

  expect(model.sheet).toMatchObject({
    expiration: "20/12/2026",
    priceCents: 479,
    quantity: "3",
  });
  expect(model.rescanCount).toBe(3);
  expect(model.onList).toBe(true);
});

it("SHOULD NOT announce +1 WHEN the quantity is empty (kg/L)", () => {
  const model = scanSheetFromResult(
    result(
      { quantity: undefined, unit: StockUnits.KILOGRAM },
      { rescanned: true },
    ),
  );

  expect(model.rescanCount).toBeUndefined();
  expect(model.sheet.quantity).toBe("");
});

it("SHOULD ask for the name WHEN nobody knows the code (FR 10-11)", () => {
  const model = scanSheetFromResult(
    result({ description: "Produto 7891234567895" }, { source: "NONE" }),
  );

  expect(model).toMatchObject({
    nameHint: true,
    originalName: "Produto 7891234567895",
    showName: true,
    sourceKey: "sourceNone",
  });
});

it("SHOULD show the name WITHOUT the hint WHEN Open Food Facts named the row", () => {
  const model = scanSheetFromResult(
    result({ description: "Café 500 g" }, { source: "OPEN_FOOD_FACTS" }),
  );

  expect(model).toMatchObject({
    nameHint: false,
    showName: true,
    sourceKey: "sourceSuggested",
  });
});

it("SHOULD read a line total typed on the first read", () => {
  const model = scanSheetFromResult(
    result({ lineTotalCents: 1200, priceInput: "LINE" }),
  );

  expect(model.sheet).toMatchObject({ priceCents: 1200, priceInput: "LINE" });
});

describe("lineTotalOf", () => {
  const sheet = scanSheetFromResult(
    result({ quantity: 3, unitPriceCents: 479 }),
  ).sheet;

  it("SHOULD multiply the unit price by the quantity, keep a typed total AND be empty without price", () => {
    expect(lineTotalOf(sheet)).toBe(1437);
    expect(lineTotalOf({ ...sheet, priceInput: "LINE" })).toBe(479);
    expect(lineTotalOf({ ...sheet, priceCents: 0 })).toBeUndefined();
    expect(lineTotalOf({ ...sheet, quantity: "" })).toBeUndefined();
  });
});
