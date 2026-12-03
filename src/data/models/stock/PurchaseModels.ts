import {
  ClosedPurchaseEntity,
  ClosePreviewEntity,
  ClosingDraftEntity,
  ClosingDraftSummaryEntity,
  ClosingInfoEntity,
  ItemPricePointEntity,
  ListPurchasesEntity,
  MarketEntity,
  PendingPurchaseEntity,
  PurchaseEntity,
  PurchaseRowByCodeEntity,
  PurchaseRowEntity,
  PurchaseRowResultEntity,
  PurchaseRowStates,
  PurchaseStatuses,
  PurchaseViewEntity,
} from "@domain/entities/stock/PurchaseEntity";
import { StockUnits } from "@domain/entities/stock/StockEntity";

type Json = Record<string, unknown>;

export function parseClosedPurchase(data: Json): ClosedPurchaseEntity {
  return {
    list: data.list as ClosedPurchaseEntity["list"],
    purchase: parsePurchase(data.purchase as Json),
    splitId: optional(data.splitId),
    stock: data.stock as ClosedPurchaseEntity["stock"],
    transactionId: optional(data.transactionId),
  };
}

export function parseClosePreview(data: Json): ClosePreviewEntity {
  const changes = data.draftChanges as Json | undefined;

  return {
    draft: optional<ClosingDraftEntity>(data.draft),
    draftChanges: {
      added: Number(changes?.added ?? 0),
      removed: Number(changes?.removed ?? 0),
    },
    draftUpdatedAt: optional(data.draftUpdatedAt),
    draftUpdatedBy: optional(data.draftUpdatedBy),
    expirations: (data.expirations as ClosePreviewEntity["expirations"]) ?? [],
    financeError: optional(data.financeError),
    financeParts: data.financeParts
      ? (data.financeParts as Json[]).map((part) => ({
          categoryId: optional(part.categoryId),
          kind: part.kind as "ADJUSTMENT" | "CATEGORY" | "NO_PRICE",
          valueCents: part.valueCents as number,
        }))
      : undefined,
    missingPrices: (data.missingPrices as string[]) ?? [],
    needsDefaultFinanceCategory: data.needsDefaultFinanceCategory === true,
    newItems: ((data.newItems as Json[]) ?? []).map((item) => ({
      description: item.description as string,
      rowId: item.rowId as string,
      suggestion: optional(item.suggestion),
      unit: optional(item.unit),
    })),
    unitConflicts:
      (data.unitConflicts as ClosePreviewEntity["unitConflicts"]) ?? [],
    unknownWeight: (data.unknownWeight as string[]) ?? [],
  };
}

export function parseItemPrices(data: Json): {
  items: ItemPricePointEntity[];
  nextCursor?: string;
} {
  return {
    items: (data.items as ItemPricePointEntity[]) ?? [],
    nextCursor: optional(data.nextCursor),
  };
}

export function parseListPurchases(data: Json): ListPurchasesEntity {
  return {
    items: ((data.items as Json[]) ?? []).map((item) =>
      "purchase" in item ? parsePurchaseView(item) : parsePurchase(item),
    ),
    nextCursor: optional(data.nextCursor),
  };
}

export function parseMarket(data: Json): MarketEntity {
  return {
    id: data.id as string,
    name: data.name as string,
    neighborhood: optional<string>(data.neighborhood),
    owner: data.owner as string,
    ownerId: data.ownerId as string,
    status: data.status as MarketEntity["status"],
  };
}

export function parsePendingPurchases(data: Json): PendingPurchaseEntity[] {
  return ((data.items as Json[]) ?? []).map((item) => ({
    cartTotalCents: item.cartTotalCents as number,
    checkedCount: item.checkedCount as number,
    closing: parseClosing(item.closing),
    closingDraft: parseClosingDraft(item.closingDraft),
    id: item.id as string,
    lastActivityAt: item.lastActivityAt as string,
    listId: item.listId as string,
    listName: item.listName as string,
    marketName: item.marketName as string,
    status: item.status as PurchaseStatuses,
  }));
}

export function parsePurchase(data: Json): PurchaseEntity {
  return {
    accountId: optional(data.accountId),
    closing: parseClosing(data.closing),
    closingDraft: parseClosingDraft(data.closingDraft),
    creditCardId: optional(data.creditCardId),
    currency: data.currency as string,
    id: data.id as string,
    invoiceMonth: optional(data.invoiceMonth),
    lastActivityAt: data.lastActivityAt as string,
    listId: data.listId as string,
    marketId: data.marketId as string,
    purchaseDate: data.purchaseDate as string,
    receiptTotalCents: optional(data.receiptTotalCents),
    splitId: optional(data.splitId),
    startedBy: optional(data.startedBy),
    status: data.status as PurchaseStatuses,
    transactionId: optional(data.transactionId),
  };
}

export function parsePurchaseRow(data: Json): PurchaseRowEntity {
  const lastPrice = data.lastPrice as Json | null | undefined;

  return {
    brandId: optional(data.brandId),
    checkedAt: data.checkedAt as string,
    checkedBy: optional(data.checkedBy),
    description: data.description as string,
    expirationDate: optional(data.expirationDate),
    id: data.id as string,
    itemId: optional(data.itemId),
    itemUnit: optional<StockUnits>(data.itemUnit),
    lastPrice: lastPrice
      ? {
          date: lastPrice.date as string,
          unitPriceCents: lastPrice.unitPriceCents as number,
        }
      : undefined,
    lineTotalCents: optional(data.lineTotalCents),
    listRowId: optional(data.listRowId),
    priceChangePercent: optional(data.priceChangePercent),
    priceInput: optional(data.priceInput),
    quantity: optional(data.quantity),
    state: data.state as PurchaseRowStates,
    unit: optional<StockUnits>(data.unit),
    unitLocked: data.unitLocked === true,
    unitPriceCents: optional(data.unitPriceCents),
    unknownPrice: data.unknownPrice === true,
  };
}

export function parsePurchaseRowByCode(data: Json): PurchaseRowByCodeEntity {
  return {
    // Spec 136: an API without the flag (older) is read as a new row.
    rescanned: data.rescanned === true,
    row: parsePurchaseRow(data.row as Json),
    similarItems: Array.isArray(data.similarItems)
      ? (data.similarItems as Json[]).map((item) => ({
          description: item.description as string,
          id: item.id as string,
          unit: item.unit as string,
        }))
      : undefined,
    source: data.source as PurchaseRowByCodeEntity["source"],
  };
}

export function parsePurchaseRowResult(data: Json): PurchaseRowResultEntity {
  return {
    conflict: optional(data.conflict),
    convertedToOutside: data.convertedToOutside === true,
    row: parsePurchaseRow(data.row as Json),
  };
}

export function parsePurchaseView(data: Json): PurchaseViewEntity {
  return {
    cart: data.cart as PurchaseViewEntity["cart"],
    forecastCents: data.forecastCents as number,
    otherCarts: (data.otherCarts as PurchaseViewEntity["otherCarts"]) ?? [],
    purchase: parsePurchase(data.purchase as Json),
    remaining: data.remaining as PurchaseViewEntity["remaining"],
    rows: ((data.rows as Json[]) ?? []).map(parsePurchaseRow),
  };
}

// The API shape (camelCase, money in minor units, nulls for absent values) mapped to the domain entities (spec 120 §7).
function optional<T>(value: unknown): T | undefined {
  return value === null || value === undefined ? undefined : (value as T);
}

// Spec 138 FR 4: `closing` is `{ at, by: { id, name }, expiresAt }` while the lock is valid, null otherwise.
function parseClosing(value: unknown): ClosingInfoEntity | undefined {
  const closing = value as Json | null | undefined;

  return closing
    ? {
        at: closing.at as string,
        by: closing.by as ClosingInfoEntity["by"],
        expiresAt: closing.expiresAt as string,
      }
    : undefined;
}

function parseClosingDraft(
  value: unknown,
): ClosingDraftSummaryEntity | undefined {
  return optional<ClosingDraftSummaryEntity>(value);
}
