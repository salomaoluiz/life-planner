import { PurchaseRowStates } from "@domain/entities/stock/PurchaseEntity";
import { StockUnits } from "@domain/entities/stock/StockEntity";

import {
  parseExpiration,
  priceFields,
  sheetQuantityError,
  SheetState,
  sheetToRowParams,
  unitHelperOf,
} from "./purchaseSheet";

const sheet: SheetState = {
  description: "Leite",
  expiration: "",
  isNew: true,
  priceCents: 489,
  priceInput: "UNIT",
  quantity: "1",
  rowId: "row-1",
  unit: StockUnits.UNIT,
};

describe("parseExpiration", () => {
  it("SHOULD read dd/mm/aaaa, mm/aaaa, empty AND refuse garbage", () => {
    expect(parseExpiration("20/12/2026")).toBe("2026-12-20");
    expect(parseExpiration("12/2026")).toBe("2026-12-01");
    expect(parseExpiration("  ")).toBeNull();
    expect(parseExpiration("32/01/2026")).toBeUndefined();
    expect(parseExpiration("abc")).toBeUndefined();
  });
});

describe("priceFields", () => {
  it("SHOULD send the unit price, the line total OR nothing", () => {
    expect(priceFields(sheet)).toEqual({ unitPriceCents: 489 });
    expect(priceFields({ ...sheet, priceInput: "LINE" })).toEqual({
      lineTotalCents: 489,
    });
    expect(priceFields({ ...sheet, priceCents: 0 })).toEqual({});
  });
});

describe("sheetToRowParams", () => {
  it("SHOULD build an IN_CART row WITH the typed price, quantity AND expiration", () => {
    expect(
      sheetToRowParams(
        { ...sheet, expiration: "20/12/2026", quantity: "2,5" },
        "brand-1",
      ),
    ).toMatchObject({
      brandId: "brand-1",
      expirationDate: "2026-12-20",
      priceInput: "UNIT",
      quantity: 2.5,
      rowId: "row-1",
      state: PurchaseRowStates.IN_CART,
      unitPriceCents: 489,
    });
  });

  it("SHOULD leave the quantity, the price type AND the expiration out WHEN empty", () => {
    const params = sheetToRowParams({
      ...sheet,
      expiration: "abc",
      priceCents: 0,
      quantity: "",
    });

    expect(params.quantity).toBeUndefined();
    expect(params.priceInput).toBeUndefined();
    expect(params.expirationDate).toBeUndefined();
  });
});

describe("sheetQuantityError (spec 137 FR 5)", () => {
  it("SHOULD refuse a decimal quantity WHEN the unit is unit AND accept it for kg and liter", () => {
    expect(sheetQuantityError({ ...sheet, quantity: "1,5" })).toBe(
      "wholeNumbersOnly",
    );
    expect(
      sheetQuantityError({
        ...sheet,
        quantity: "1,5",
        unit: StockUnits.KILOGRAM,
      }),
    ).toBeUndefined();
    expect(sheetQuantityError({ ...sheet, quantity: "" })).toBeUndefined();
    expect(sheetQuantityError({ ...sheet, quantity: "3" })).toBeUndefined();
  });
});

describe("unitHelperOf (spec 137 FR 6/7)", () => {
  it("SHOULD say locked, will-change OR nothing", () => {
    expect(unitHelperOf({ ...sheet, unitLocked: true })).toBe("locked");
    expect(
      unitHelperOf({
        ...sheet,
        itemUnit: StockUnits.UNIT,
        unit: StockUnits.KILOGRAM,
      }),
    ).toBe("willChange");
    expect(
      unitHelperOf({ ...sheet, itemUnit: StockUnits.UNIT }),
    ).toBeUndefined();
    expect(unitHelperOf(sheet)).toBeUndefined();
  });

  it("SHOULD send the chosen unit in the row params", () => {
    expect(sheetToRowParams({ ...sheet, unit: StockUnits.KILOGRAM }).unit).toBe(
      StockUnits.KILOGRAM,
    );
  });
});
