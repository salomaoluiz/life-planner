import { PurchaseRowStates } from "@domain/entities/stock/PurchaseEntity";
import { StockUnits } from "@domain/entities/stock/StockEntity";

import type { ToBuyRow } from "../Purchase/models/PurchaseUIModel";

export interface SaveRowParams {
  brandId?: string;
  description: string;
  expirationDate?: null | string;
  itemId?: string;
  lineTotalCents?: number;
  listRowId?: string;
  priceInput?: "LINE" | "UNIT";
  quantity?: number;
  rowId: string;
  state?: PurchaseRowStates;
  unit: StockUnits;
  unitPriceCents?: number;
}

export interface SheetState {
  // Spec 133 FR 18: the item of the row and the brand chosen for its lot.
  brandId?: string;
  brandPrices?: ToBuyRow["brandPrices"];
  description: string;
  expiration: string;
  isNew: boolean;
  itemId?: string;
  // Spec 137: what the stock says about the item of the row (the unit can't change while it has stock).
  itemStock?: number;
  itemUnit?: StockUnits;
  listRowId?: string;
  priceCents: number;
  priceInput: "LINE" | "UNIT";
  purchaseRowId?: string;
  quantity: string;
  // The purchase row being edited (a cart row), or the one a list row will become.
  rowId: string;
  unit: StockUnits;
  unitLocked?: boolean;
}

// dd/mm/yyyy (or mm/yyyy: the last day of the month is not guessed, the first is) → an ISO day, or undefined.
export function parseExpiration(text: string): null | string | undefined {
  const value = text.trim();

  if (value === "") {
    return null;
  }

  const full = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  const month = /^(\d{1,2})\/(\d{4})$/.exec(value);
  let parts = [0, 0, 0];

  if (full) {
    parts = [Number(full[1]), Number(full[2]), Number(full[3])];
  } else if (month) {
    parts = [1, Number(month[1]), Number(month[2])];
  }

  const [day, monthNumber, year] = parts;

  if (!year || monthNumber < 1 || monthNumber > 12 || day < 1 || day > 31) {
    return undefined;
  }

  return `${year}-${String(monthNumber).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function priceFields(sheet: SheetState) {
  if (sheet.priceCents <= 0) {
    return {};
  }

  return sheet.priceInput === "UNIT"
    ? { unitPriceCents: sheet.priceCents }
    : { lineTotalCents: sheet.priceCents };
}

// Spec 137 FR 4/5: `unit` takes whole numbers; the typed quantity is kept when the unit changes, never rounded.
export function sheetQuantityError(
  sheet: SheetState,
): "wholeNumbersOnly" | undefined {
  const quantity = Number(sheet.quantity.replace(",", "."));

  return sheet.unit === StockUnits.UNIT &&
    sheet.quantity.trim() !== "" &&
    Number.isFinite(quantity) &&
    !Number.isInteger(quantity)
    ? "wholeNumbersOnly"
    : undefined;
}

// What "Adicionar ao carrinho" / "Salvar e ler o próximo" writes: the typed fields of the sheet as an IN_CART row.
export function sheetToRowParams(
  sheet: SheetState,
  brandId?: string,
): SaveRowParams {
  const quantity = Number(sheet.quantity.replace(",", "."));
  const expirationDate = parseExpiration(sheet.expiration);

  return {
    brandId,
    description: sheet.description,
    expirationDate: expirationDate === undefined ? undefined : expirationDate,
    listRowId: sheet.listRowId,
    priceInput: sheet.priceCents > 0 ? sheet.priceInput : undefined,
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : undefined,
    rowId: sheet.rowId,
    state: PurchaseRowStates.IN_CART,
    unit: sheet.unit,
    ...priceFields(sheet),
  };
}

// Spec 137 FR 6/7: the helper under the unit selector, from what the sheet knows about the item.
export function unitHelperOf(
  sheet: SheetState,
): "locked" | "willChange" | undefined {
  if (sheet.unitLocked) {
    return "locked";
  }

  return sheet.itemUnit && sheet.unit !== sheet.itemUnit
    ? "willChange"
    : undefined;
}
