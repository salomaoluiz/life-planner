import { StockUnits } from "@domain/entities/stock/StockEntity";

export enum PurchaseRowStates {
  IN_CART = "IN_CART",
  NOT_FOUND = "NOT_FOUND",
}

// Spec 120: OPEN → ENDED → CLOSED, or DISCARDED. Only CLOSED writes stock and finance.
export enum PurchaseStatuses {
  CLOSED = "CLOSED",
  DISCARDED = "DISCARDED",
  ENDED = "ENDED",
  OPEN = "OPEN",
}

export interface ClosedPurchaseEntity {
  list: { removedRows: number; updatedRows: number };
  purchase: PurchaseEntity;
  splitId?: string;
  stock: { lots: number; newItems: number };
  transactionId?: string;
}
export interface ClosePreviewEntity {
  expirations: Array<{ rowId: string; suggestedDate: string }>;
  financeError?: string;
  financeParts?: Array<{
    categoryId?: string;
    kind: PurchaseFinancePartKinds;
    valueCents: number;
  }>;
  missingPrices: string[];
  needsDefaultFinanceCategory: boolean;
  newItems: Array<{
    description: string;
    rowId: string;
    suggestion?: { description: string; itemId: string };
    unit?: string;
  }>;
  // Spec 137 FR 10: rows in another unit than their item while the item got stock.
  unitConflicts: PurchaseUnitConflictEntity[];
  unknownWeight: string[];
}

export interface ItemPricePointEntity {
  date: string;
  id: string;
  marketId: string;
  unitPriceCents: number;
}

export interface ListPurchasesEntity {
  items: Array<PurchaseEntity | PurchaseViewEntity>;
  nextCursor?: string;
}

export interface MarketEntity {
  id: string;
  name: string;
  neighborhood?: string;
  owner: string;
  ownerId: string;
  status: "ACTIVE" | "ARCHIVED";
}

export interface PendingPurchaseEntity {
  cartTotalCents: number;
  checkedCount: number;
  id: string;
  lastActivityAt: string;
  listId: string;
  listName: string;
  marketName: string;
  status: PurchaseStatuses;
}

export interface PurchaseEntity {
  accountId?: string;
  closing?: { at: string; by: string };
  creditCardId?: string;
  currency: string;
  id: string;
  invoiceMonth?: string;
  lastActivityAt: string;
  listId: string;
  marketId: string;
  purchaseDate: string;
  receiptTotalCents?: number;
  splitId?: string;
  startedBy?: string;
  status: PurchaseStatuses;
  transactionId?: string;
}

export type PurchaseFinancePartKinds = "ADJUSTMENT" | "CATEGORY" | "NO_PRICE";

export interface PurchaseOtherCartEntity {
  listRowId: string;
  marketName: string;
  purchaseId: string;
  userName: string;
}

export type PurchasePriceInputs = "LINE" | "UNIT";

export interface PurchaseRowByCodeEntity {
  // Spec 136: the code was already in the cart and its row took +1.
  rescanned: boolean;
  row: PurchaseRowEntity;
  // Spec 133 FR 22: for an unknown code, up to 3 items of the owner that could be its generic item.
  similarItems?: { description: string; id: string; unit: string }[];
  source: PurchaseRowCodeSource;
}

// Spec 121 FR 25: where the row of a scanned code came from.
export type PurchaseRowCodeSource = "ITEM" | "NONE" | "OPEN_FOOD_FACTS";

export interface PurchaseRowEntity {
  // Spec 133 FR 18: the brand of the lot this row will create.
  brandId?: string;
  checkedAt: string;
  checkedBy?: { id: string; name: string };
  description: string;
  expirationDate?: string;
  id: string;
  itemId?: string;
  // Spec 137: the unit of the item of the row and whether the item has stock (the unit can't change then).
  itemUnit?: StockUnits;
  lastPrice?: { date: string; unitPriceCents: number };
  lineTotalCents?: number;
  listRowId?: string;
  priceChangePercent?: number;
  priceInput?: PurchasePriceInputs;
  quantity?: number;
  state: PurchaseRowStates;
  unit?: StockUnits;
  unitLocked?: boolean;
  unitPriceCents?: number;
  unknownPrice: boolean;
}

export interface PurchaseRowResultEntity {
  conflict?: { purchaseId: string; userName: string };
  convertedToOutside: boolean;
  row: PurchaseRowEntity;
}

export interface PurchaseUnitConflictEntity {
  description: string;
  itemId: string;
  itemQuantity: number;
  itemUnit: StockUnits;
  rowId: string;
  rowUnit: StockUnits;
}

// The purchase with its rows, the cart, what is left on the list and the forecast (FR 19-20).
export interface PurchaseViewEntity {
  cart: { count: number; totalCents: number; unpricedCount: number };
  forecastCents: number;
  otherCarts: PurchaseOtherCartEntity[];
  purchase: PurchaseEntity;
  remaining: { count: number; estimatedCents: number; pricedCount: number };
  rows: PurchaseRowEntity[];
}
