import {
  RestockSummaryEntity,
  ShoppingListCardEntity,
  ShoppingListDetailEntity,
  ShoppingListEntity,
  ShoppingListRowEntity,
  ShoppingListRowResultEntity,
} from "@domain/entities/stock/ShoppingListEntity";
import {
  AiUsageEntity,
  ItemSuggestionEntity,
  StockBarcodeLookupEntity,
} from "@domain/entities/stock/StockBarcodeEntity";
import {
  StockBrandPrices,
  StockGroupSuggestion,
} from "@domain/entities/stock/StockBrandEntity";
import {
  StockCategoryEntity,
  StockLocationDetailEntity,
  StockLocationEntity,
  StockOwnerChangePreviewEntity,
  StockSuggestionEntity,
} from "@domain/entities/stock/StockCatalogEntity";
import StockEntity from "@domain/entities/stock/StockEntity";
import StockMovementEntity from "@domain/entities/stock/StockMovementEntity";
import {
  ConsumptionWeekEntity,
  WasteEntity,
} from "@domain/entities/stock/StockWasteEntity";
import { PurchaseRepository } from "@domain/repositories/stock/purchaseRepository";

export interface StockOwnerParams {
  owner: string;
  ownerId: string;
}

export type StockRepository = PurchaseRepository & {
  addShoppingListRow(
    params: AddShoppingListRowRepositoryParams,
  ): Promise<ShoppingListRowResultEntity>;
  createShoppingList(
    params: CreateShoppingListRepositoryParams,
  ): Promise<ShoppingListEntity>;
  createStockBrand(
    params: CreateStockBrandRepositoryParams,
  ): Promise<StockEntity>;
  createStockCategory(
    params: CreateStockCategoryRepositoryParams,
  ): Promise<void>;
  createStockCategorySuggestions(
    params: CreateStockSuggestionsRepositoryParams,
  ): Promise<void>;
  createStockItem(
    params: CreateStockItemRepositoryParams,
  ): Promise<StockEntity>;
  createStockLocation(
    params: CreateStockLocationRepositoryParams,
  ): Promise<void>;
  createStockLocationSuggestions(
    params: CreateStockSuggestionsRepositoryParams,
  ): Promise<void>;
  createStockMovement(
    params: CreateStockMovementRepositoryParams,
  ): Promise<{ item: StockEntity; movements: StockMovementEntity[] }>;
  deleteShoppingListRow(rowId: string): Promise<void>;
  deleteStockBrand(params: StockBrandRefRepositoryParams): Promise<StockEntity>;
  deleteStockCategory(
    params: DeleteStockCatalogRepositoryParams,
  ): Promise<void>;
  deleteStockItem(params: DeleteStockItemRepositoryParams): Promise<void>;
  deleteStockLocation(
    params: DeleteStockCatalogRepositoryParams,
  ): Promise<void>;
  dismissLeftover(params: DismissLeftoverRepositoryParams): Promise<void>;
  dismissStockGroup(params: DismissStockGroupRepositoryParams): Promise<void>;
  getAiUsage(): Promise<AiUsageEntity>;
  getConsumptionWeeks(
    params: GetConsumptionWeeksRepositoryParams,
  ): Promise<ConsumptionWeekEntity[]>;
  getFrequentStockItems(limit?: number): Promise<StockEntity[]>;
  getOwnerChangePreview(
    params: OwnerChangePreviewRepositoryParams,
  ): Promise<StockOwnerChangePreviewEntity>;
  getRestockSummary(): Promise<RestockSummaryEntity>;
  getShoppingList(id: string): Promise<ShoppingListDetailEntity>;
  getShoppingLists(
    params: GetShoppingListsRepositoryParams,
  ): Promise<ShoppingListCardEntity[]>;
  getStockBrandPrices(itemId: string): Promise<StockBrandPrices[]>;
  getStockCategories(
    params: GetStockCatalogRepositoryParams,
  ): Promise<StockCategoryEntity[]>;
  getStockGroupSuggestions(ownerId: string): Promise<StockGroupSuggestion[]>;
  getStockItem(id: string): Promise<StockEntity>;
  getStockItems(ownerId: string): Promise<StockEntity[]>;
  getStockLocation(id: string): Promise<StockLocationDetailEntity>;
  getStockLocations(
    params: GetStockCatalogRepositoryParams,
  ): Promise<StockLocationEntity[]>;
  getStockMovements(
    params: GetStockMovementsRepositoryParams,
  ): Promise<{ items: StockMovementEntity[]; nextCursor?: string }>;
  getWaste(params: GetWasteRepositoryParams): Promise<WasteEntity>;
  lookupStockBarcode(code: string): Promise<StockBarcodeLookupEntity>;
  mergeStockItems(
    params: MergeStockItemsRepositoryParams,
  ): Promise<StockEntity>;
  setStockGestureExpiration(
    params: StockGestureExpirationRepositoryParams,
  ): Promise<StockEntity>;
  splitStockBrand(
    params: SplitStockBrandRepositoryParams,
  ): Promise<{ created: StockEntity; source: StockEntity }>;
  suggestStockItem(
    params: SuggestStockItemRepositoryParams,
  ): Promise<ItemSuggestionEntity>;
  suggestStockItems(
    params: SuggestStockItemsRepositoryParams,
  ): Promise<StockSuggestionEntity[]>;
  undoStockGesture(params: StockGestureRepositoryParams): Promise<StockEntity>;
  updateShoppingList(
    params: UpdateShoppingListRepositoryParams,
  ): Promise<ShoppingListEntity>;
  updateShoppingListRow(
    params: UpdateShoppingListRowRepositoryParams,
  ): Promise<ShoppingListRowEntity>;
  updateStockBrand(
    params: UpdateStockBrandRepositoryParams,
  ): Promise<StockEntity>;
  updateStockCategory(
    params: UpdateStockCategoryRepositoryParams,
  ): Promise<void>;
  updateStockItem(params: UpdateStockItemRepositoryParams): Promise<void>;
  updateStockLocation(
    params: UpdateStockLocationRepositoryParams,
  ): Promise<void>;
};

// Spec 118: shopping lists. `undefined` = unchanged, `null` clears an estimate.
interface AddShoppingListRowRepositoryParams {
  description?: string;
  estimatedUnitPriceCents?: number;
  itemId?: string;
  listId: string;
  origin?: string;
  quantity: number;
  restore?: boolean;
  unit?: string;
}

interface CreateShoppingListRepositoryParams extends StockOwnerParams {
  currency?: string;
  isDefault?: boolean;
  name: string;
}

interface CreateStockBrandRepositoryParams extends NewStockBrandRepositoryParams {
  itemId: string;
  ownerId: string;
}

interface CreateStockCategoryRepositoryParams extends StockOwnerParams {
  color: string;
  financeCategoryId?: string;
  icon: string;
  name: string;
  parentId?: string;
}

interface CreateStockItemRepositoryParams extends StockOwnerParams {
  brand?: NewStockBrandRepositoryParams;
  categoryId?: string;
  description: string;
  expirationDate?: Date;
  idealQuantity?: number;
  locationId?: string;
  minQuantity?: number;
  notes?: string;
  openedShelfLifeDays?: number;
  purchaseDate?: Date;
  quantity: number;
  quickStep?: number;
  shoppingListId?: string;
  stockOnly: boolean;
  unit: string;
  warnDaysClosed: number;
  warnDaysOpened: number;
}

interface CreateStockLocationRepositoryParams extends StockOwnerParams {
  color: string;
  icon: string;
  name: string;
  parentId?: string;
}

interface CreateStockMovementRepositoryParams {
  // Spec 133 FR 13: an existing brand, or a new one created in the same request.
  brandId?: string;
  clientId?: string;
  countedQuantity?: number;
  currency?: string;
  expirationDate?: Date;
  expiredLots?: string;
  gestureId?: string;
  itemId: string;
  lotId?: string;
  newBrand?: NewStockBrandRepositoryParams;
  note?: string;
  ownerId: string;
  purchaseDate?: Date;
  quantity?: number;
  reason?: string;
  target?: string;
  type: string;
  unitPriceCents?: number;
}

// Spec 125 FR 24: the chosen suggestion keys (omitted = all).
interface CreateStockSuggestionsRepositoryParams extends StockOwnerParams {
  keys?: string[];
}

interface DeleteStockCatalogRepositoryParams {
  id: string;
  // Spec 125 FR 21-23: a category/location id or "none" (items without one).
  moveTo?: string;
}

interface DeleteStockItemRepositoryParams {
  id: string;
  ownerId: string;
}

interface DismissLeftoverRepositoryParams {
  // false undoes the dismissal.
  dismissed: boolean;
  lotId: string;
}

interface DismissStockGroupRepositoryParams {
  key: string;
  ownerId: string;
}

interface GetConsumptionWeeksRepositoryParams {
  itemId: string;
}

interface GetShoppingListsRepositoryParams {
  includeArchived?: boolean;
  ownerId?: string;
}

// No owner = every owner the user can read ("Todos", spec 125).
interface GetStockCatalogRepositoryParams {
  includeArchived?: boolean;
  owner?: string;
  ownerId?: string;
}

interface GetStockMovementsRepositoryParams {
  cursor?: string;
  itemId: string;
}

interface GetWasteRepositoryParams {
  all?: boolean;
  month?: string;
  ownerId?: string;
}

interface MergeStockItemsRepositoryParams {
  idealQuantity?: null | number;
  minQuantity?: null | number;
  name?: string;
  ownerId: string;
  sourceItemIds: string[];
  targetItemId: string;
}

// Days are `Date`s (local calendar days); `null` clears an optional on update.
// Spec 133 FR 3: the first brand of the item (the "Sem marca" brand when absent).
interface NewStockBrandRepositoryParams {
  barcode?: string;
  description?: string;
  estimatedUnitPriceCents?: number;
  name: string;
}

interface OwnerChangePreviewRepositoryParams extends StockOwnerParams {
  itemId: string;
}

interface SplitStockBrandRepositoryParams extends StockBrandRefRepositoryParams {
  name?: string;
}

interface StockBrandRefRepositoryParams {
  brandId: string;
  itemId: string;
  ownerId: string;
}

interface StockGestureExpirationRepositoryParams extends StockGestureRepositoryParams {
  expirationDate: Date;
}

interface StockGestureRepositoryParams {
  clientId?: string;
  gestureId: string;
  // The owner whose cached list the change invalidates.
  ownerId: string;
}

// Spec 121: exactly one of `barcode` / `name`.
interface SuggestStockItemRepositoryParams extends StockOwnerParams {
  barcode?: string;
  name?: string;
}

interface SuggestStockItemsRepositoryParams {
  owner?: string;
  ownerId?: string;
  q: string;
}

interface UpdateShoppingListRepositoryParams {
  currency?: string;
  defaultFinanceCategoryId?: null | string;
  defaultMarketId?: null | string;
  id: string;
  isDefault?: boolean;
  name?: string;
  // Spec 123 FR 9: "Compro a cada N dias" (1-90).
  purchaseIntervalDays?: number;
  status?: string;
}

interface UpdateShoppingListRowRepositoryParams {
  description?: string;
  estimatedUnitPriceCents?: null | number;
  id: string;
  quantity?: number;
  unit?: string;
}

// `undefined` = unchanged, `null` clears.
interface UpdateStockBrandRepositoryParams extends StockBrandRefRepositoryParams {
  addBarcodes?: string[];
  archived?: boolean;
  description?: null | string;
  estimatedUnitPriceCents?: null | number;
  name?: string;
  notes?: null | string;
  removeBarcodes?: string[];
}

interface UpdateStockCategoryRepositoryParams {
  applyToChildren?: boolean;
  childColors?: Record<string, string>;
  color?: string;
  financeCategoryId?: null | string;
  icon?: string;
  id: string;
  name?: string;
  parentId?: null | string;
  status?: string;
}

interface UpdateStockItemRepositoryParams {
  categoryId?: null | string;
  description?: string;
  id: string;
  idealQuantity?: null | number;
  locationId?: null | string;
  minQuantity?: null | number;
  notes?: null | string;
  openedShelfLifeDays?: null | number;
  owner?: string;
  ownerId?: string;
  // The owner the item is in now: its cached list is invalidated, and the new owner's too.
  previousOwnerId: string;
  quickStep?: null | number;
  shoppingListId?: null | string;
  stockOnly?: boolean;
  unit?: string;
  warnDaysClosed?: number;
  warnDaysOpened?: number;
}

interface UpdateStockLocationRepositoryParams {
  applyToChildren?: boolean;
  childColors?: Record<string, string>;
  color?: string;
  icon?: string;
  id: string;
  name?: string;
  parentId?: null | string;
  status?: string;
}

export {
  AddShoppingListRowRepositoryParams,
  CreateShoppingListRepositoryParams,
  CreateStockBrandRepositoryParams,
  CreateStockCategoryRepositoryParams,
  CreateStockItemRepositoryParams,
  CreateStockLocationRepositoryParams,
  CreateStockMovementRepositoryParams,
  CreateStockSuggestionsRepositoryParams,
  DeleteStockCatalogRepositoryParams,
  DeleteStockItemRepositoryParams,
  DismissLeftoverRepositoryParams,
  DismissStockGroupRepositoryParams,
  GetConsumptionWeeksRepositoryParams,
  GetShoppingListsRepositoryParams,
  GetStockCatalogRepositoryParams,
  GetStockMovementsRepositoryParams,
  GetWasteRepositoryParams,
  MergeStockItemsRepositoryParams,
  NewStockBrandRepositoryParams,
  OwnerChangePreviewRepositoryParams,
  SplitStockBrandRepositoryParams,
  StockBrandRefRepositoryParams,
  StockGestureExpirationRepositoryParams,
  StockGestureRepositoryParams,
  SuggestStockItemRepositoryParams,
  SuggestStockItemsRepositoryParams,
  UpdateShoppingListRepositoryParams,
  UpdateShoppingListRowRepositoryParams,
  UpdateStockBrandRepositoryParams,
  UpdateStockCategoryRepositoryParams,
  UpdateStockItemRepositoryParams,
  UpdateStockLocationRepositoryParams,
};
