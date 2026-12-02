import {
  PurchaseRowByCodeEntity,
  PurchaseRowCodeSource,
} from "@domain/entities/stock/PurchaseEntity";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import { SheetState } from "@screens/Stock/models/purchaseSheet";

export interface ScanSheetModel {
  // FR 3: the last price paid (when the stock knows one), for the helper line.
  lastPrice?: { cents: number; date: string };
  // FR 11: the code gave no name (placeholder): the name field takes focus.
  nameHint: boolean;
  // FR 8: the row is linked to a row of the list.
  onList: boolean;
  // The name the row had when the sheet opened, for a blank name on save.
  originalName: string;
  // FR 9: the quantity after the +1 of a re-scan (never for an empty quantity).
  rescanCount?: number;
  sheet: SheetState;
  // FR 10: a row without item and list row can be named.
  showName: boolean;
  sourceKey: ScanSourceKeys;
}

export type ScanSourceKeys = "sourceItem" | "sourceNone" | "sourceSuggested";

const SOURCE_KEYS: Record<PurchaseRowCodeSource, ScanSourceKeys> = {
  ITEM: "sourceItem",
  NONE: "sourceNone",
  OPEN_FOOD_FACTS: "sourceSuggested",
};

// The line total the sheet shows under the price: per unit × quantity, or the typed total (undefined without price).
export function lineTotalOf(sheet: SheetState): number | undefined {
  if (sheet.priceCents <= 0) {
    return undefined;
  }

  if (sheet.priceInput === "LINE") {
    return sheet.priceCents;
  }

  const quantity = Number(sheet.quantity.replace(",", "."));

  return Number.isFinite(quantity) && quantity > 0
    ? Math.round(sheet.priceCents * quantity)
    : undefined;
}

// Spec 136 FR 3, 8-11: what the "Marcar item" sheet of the reader starts with, from the `by-code` answer.
export function scanSheetFromResult(
  result: PurchaseRowByCodeEntity,
): ScanSheetModel {
  const { row } = result;
  const showName = !row.itemId && !row.listRowId;
  const price = initialPrice(row, result);

  return {
    lastPrice: row.lastPrice
      ? { cents: row.lastPrice.unitPriceCents, date: row.lastPrice.date }
      : undefined,
    nameHint: showName && result.source === "NONE",
    onList: !!row.listRowId,
    originalName: row.description,
    rescanCount:
      result.rescanned && row.quantity !== undefined ? row.quantity : undefined,
    sheet: {
      brandId: row.brandId,
      description: row.description,
      expiration: toDisplayDay(row.expirationDate),
      isNew: false,
      itemId: row.itemId,
      itemUnit: row.itemUnit,
      listRowId: row.listRowId,
      priceCents: price.cents,
      priceInput: price.input,
      quantity:
        row.quantity === undefined
          ? ""
          : String(row.quantity).replace(".", ","),
      rowId: row.id,
      unit: row.unit ?? row.itemUnit ?? StockUnits.UNIT,
      unitLocked: row.unitLocked,
    },
    showName,
    sourceKey: SOURCE_KEYS[result.source],
  };
}

// The price typed on the first read wins; else the last price paid per unit; else empty.
function initialPrice(
  row: PurchaseRowByCodeEntity["row"],
  result: PurchaseRowByCodeEntity,
): { cents: number; input: "LINE" | "UNIT" } {
  if (row.unitPriceCents && row.unitPriceCents > 0) {
    return { cents: row.unitPriceCents, input: "UNIT" };
  }

  if (
    row.lineTotalCents &&
    row.lineTotalCents > 0 &&
    row.priceInput === "LINE"
  ) {
    return { cents: row.lineTotalCents, input: "LINE" };
  }

  return { cents: result.row.lastPrice?.unitPriceCents ?? 0, input: "UNIT" };
}

// yyyy-mm-dd → dd/mm/yyyy (what `parseExpiration` reads back); anything else is shown as it came.
function toDisplayDay(day: string | undefined): string {
  const match = day ? /^(\d{4})-(\d{2})-(\d{2})/.exec(day) : null;

  return match ? `${match[3]}/${match[2]}/${match[1]}` : (day ?? "");
}
