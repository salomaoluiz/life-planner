import {
  ClosedPurchaseEntity,
  ClosePreviewEntity,
  ClosingDraftEntity,
  ItemPricePointEntity,
  ListPurchasesEntity,
  MarketEntity,
  PendingPurchaseEntity,
  PurchaseEntity,
  PurchasePriceInputs,
  PurchaseRowByCodeEntity,
  PurchaseRowResultEntity,
  PurchaseRowStates,
  PurchaseViewEntity,
} from "@domain/entities/stock/PurchaseEntity";

export interface ClosePurchaseParams {
  accountId?: string;
  clientId?: string;
  creditCardId?: string;
  date: string;
  defaultFinanceCategoryId?: string;
  id: string;
  invoiceMonth?: string;
  marketId?: string;
  receiptTotalCents: number;
  rows: ClosePurchaseRowParams[];
}

export interface ClosePurchaseRowParams {
  // Spec 133 FR 18/19: the brand of the lot (implied when the item has one active brand).
  brandId?: string;
  expirationDate?: string;
  itemId?: string;
  lineTotalCents?: number;
  newItem?: {
    brandDescription?: string;
    brandName?: string;
    categoryId?: string;
    description: string;
    locationId?: string;
  };
  quantity?: number;
  rowId: string;
  unitPriceCents?: number;
  unknownPrice?: boolean;
}

export interface CreateMarketParams {
  name: string;
  neighborhood?: string;
  owner: string;
  ownerId: string;
}

export interface PurchaseRepository {
  addPurchaseRowByCode(params: {
    clientId?: string;
    code: string;
    purchaseId: string;
  }): Promise<PurchaseRowByCodeEntity>;
  changePurchaseStatus(params: {
    action: "DISCARD" | "END" | "REOPEN";
    clientId?: string;
    id: string;
  }): Promise<PurchaseEntity>;
  clearClosingDraft(id: string): Promise<void>;
  closePurchase(params: ClosePurchaseParams): Promise<ClosedPurchaseEntity>;
  // Spec 138 FR 1-6: takes or renews the lock (`takeOver` takes another member's valid one) or releases it.
  closingLock(params: {
    id: string;
    release?: boolean;
    takeOver?: boolean;
  }): Promise<void>;
  createMarket(params: CreateMarketParams): Promise<MarketEntity>;
  deleteClosedPurchase(
    id: string,
  ): Promise<Array<{ description: string; rowId: string }>>;
  deletePurchaseRow(params: {
    clientId?: string;
    purchaseId: string;
    rowId: string;
  }): Promise<void>;
  getClosePreview(params: {
    id: string;
    receiptTotalCents?: number;
  }): Promise<ClosePreviewEntity>;
  getItemPrices(params: {
    cursor?: string;
    itemId: string;
    marketId?: string;
  }): Promise<{ items: ItemPricePointEntity[]; nextCursor?: string }>;
  getListPurchases(params: {
    closed?: boolean;
    cursor?: string;
    listId: string;
  }): Promise<ListPurchasesEntity>;
  getMarkets(params: { ownerId?: string }): Promise<MarketEntity[]>;
  getPendingPurchases(): Promise<PendingPurchaseEntity[]>;
  getPurchase(id: string): Promise<PurchaseViewEntity>;
  mergePurchase(params: {
    id: string;
    targetId: string;
  }): Promise<PurchaseEntity>;
  saveClosingDraft(params: {
    draft: ClosingDraftEntity;
    id: string;
  }): Promise<void>;
  startPurchase(params: {
    id: string;
    listId: string;
    marketId: string;
    purchaseDate: string;
  }): Promise<PurchaseEntity>;
  updateClosedPurchase(params: {
    accountId?: string;
    creditCardId?: string;
    date?: string;
    id: string;
    invoiceMonth?: string;
    marketId?: string;
    receiptTotalCents?: number;
    rows?: Array<{
      lineTotalCents?: number;
      rowId: string;
      unitPriceCents?: number;
    }>;
  }): Promise<PurchaseEntity>;
  upsertPurchaseRow(
    params: UpsertPurchaseRowParams,
  ): Promise<PurchaseRowResultEntity>;
}

export interface UpsertPurchaseRowParams {
  brandId?: null | string;
  clientId?: string;
  description?: string;
  expirationDate?: null | string;
  itemId?: string;
  lineTotalCents?: null | number;
  listRowId?: string;
  priceInput?: PurchasePriceInputs;
  purchaseId: string;
  quantity?: null | number;
  rowId: string;
  state?: PurchaseRowStates;
  unit?: string;
  unitPriceCents?: null | number;
}
