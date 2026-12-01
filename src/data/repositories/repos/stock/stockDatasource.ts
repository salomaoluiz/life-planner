import {
  AiUsageModel,
  ItemSuggestionModel,
  StockBarcodeLookupModel,
} from "@data/models/stock/StockBarcodeModels";
import {
  StockCategoryModel,
  StockLocationDetailModel,
  StockLocationModel,
  StockOwnerChangePreviewModel,
  StockSuggestionModel,
} from "@data/models/stock/StockCatalogModels";
import StockModel from "@data/models/stock/StockModel";
import StockMovementModel from "@data/models/stock/StockMovementModel";
import {
  RestockSummaryEntity,
  ShoppingListCardEntity,
  ShoppingListDetailEntity,
  ShoppingListEntity,
  ShoppingListRowEntity,
  ShoppingListRowResultEntity,
} from "@domain/entities/stock/ShoppingListEntity";
import {
  StockBrandPrices,
  StockGroupSuggestion,
} from "@domain/entities/stock/StockBrandEntity";
import {
  ConsumptionWeekEntity,
  WasteEntity,
} from "@domain/entities/stock/StockWasteEntity";
import { PurchaseRepository } from "@domain/repositories/stock/purchaseRepository";

export interface StockDatasource extends PurchaseRepository {
  addShoppingListRow(
    params: AddShoppingListRowParams,
  ): Promise<ShoppingListRowResultEntity>;
  createShoppingList(
    params: CreateShoppingListParams,
  ): Promise<ShoppingListEntity>;
  createStockBrand(
    params: CreateStockBrandDatasourceParams,
  ): Promise<StockModel>;
  createStockCategory(
    params: CreateStockCategoryDatasourceParams,
  ): Promise<void>;
  createStockCategorySuggestions(
    params: CreateStockSuggestionsDatasourceParams,
  ): Promise<void>;
  createStockItem(params: CreateStockDatasourceParams): Promise<StockModel>;
  createStockLocation(
    params: CreateStockLocationDatasourceParams,
  ): Promise<void>;
  createStockLocationSuggestions(
    params: CreateStockSuggestionsDatasourceParams,
  ): Promise<void>;
  createStockMovement(
    params: CreateStockMovementDatasourceParams,
  ): Promise<{ item: StockModel; movements: StockMovementModel[] }>;
  deleteShoppingListRow(rowId: string): Promise<void>;
  deleteStockBrand(params: StockBrandRefDatasourceParams): Promise<StockModel>;
  deleteStockCategory(id: string, moveTo?: string): Promise<void>;
  deleteStockItem(id: string): Promise<void>;
  deleteStockLocation(id: string, moveTo?: string): Promise<void>;
  dismissLeftover(params: DismissLeftoverDatasourceParams): Promise<void>;
  dismissStockGroup(params: DismissStockGroupDatasourceParams): Promise<void>;
  getAiUsage(): Promise<AiUsageModel>;
  getConsumptionWeeks(
    params: GetConsumptionWeeksDatasourceParams,
  ): Promise<ConsumptionWeekEntity[]>;
  getFrequentStockItems(limit?: number): Promise<StockModel[]>;
  getOwnerChangePreview(
    params: OwnerChangePreviewDatasourceParams,
  ): Promise<StockOwnerChangePreviewModel>;
  getRestockSummary(): Promise<RestockSummaryEntity>;
  getShoppingList(id: string): Promise<ShoppingListDetailEntity>;
  getShoppingLists(
    params: GetShoppingListsParams,
  ): Promise<ShoppingListCardEntity[]>;
  getStockBrandPrices(itemId: string): Promise<StockBrandPrices[]>;
  getStockCategories(
    params: GetStockCatalogDatasourceParams,
  ): Promise<StockCategoryModel[]>;
  getStockGroupSuggestions(ownerId: string): Promise<StockGroupSuggestion[]>;
  getStockItem(id: string): Promise<StockModel>;
  getStockItems(userId: string): Promise<StockModel[]>;
  getStockLocation(id: string): Promise<StockLocationDetailModel>;
  getStockLocations(
    params: GetStockCatalogDatasourceParams,
  ): Promise<StockLocationModel[]>;
  getStockMovements(
    params: GetStockMovementsDatasourceParams,
  ): Promise<{ items: StockMovementModel[]; nextCursor?: string }>;
  getWaste(params: GetWasteDatasourceParams): Promise<WasteEntity>;
  lookupStockBarcode(code: string): Promise<StockBarcodeLookupModel>;
  mergeStockItems(params: MergeStockItemsDatasourceParams): Promise<StockModel>;
  setStockGestureExpiration(
    params: StockGestureExpirationDatasourceParams,
  ): Promise<StockModel>;
  splitStockBrand(
    params: SplitStockBrandDatasourceParams,
  ): Promise<{ created: StockModel; source: StockModel }>;
  suggestStockItem(
    params: SuggestStockItemDatasourceParams,
  ): Promise<ItemSuggestionModel>;
  suggestStockItems(
    params: SuggestStockItemsDatasourceParams,
  ): Promise<StockSuggestionModel[]>;
  undoStockGesture(params: StockGestureDatasourceParams): Promise<StockModel>;
  updateShoppingList(
    params: UpdateShoppingListParams,
  ): Promise<ShoppingListEntity>;
  updateShoppingListRow(
    params: UpdateShoppingListRowParams,
  ): Promise<ShoppingListRowEntity>;
  updateStockBrand(
    params: UpdateStockBrandDatasourceParams,
  ): Promise<StockModel>;
  updateStockCategory(
    params: UpdateStockCategoryDatasourceParams,
  ): Promise<void>;
  updateStockItem(params: UpdateStockDatasourceParams): Promise<void>;
  updateStockLocation(
    params: UpdateStockLocationDatasourceParams,
  ): Promise<void>;
}

// Spec 118: shopping lists. `undefined` = unchanged, `null` clears an estimate.
interface AddShoppingListRowParams {
  description?: string;
  estimatedUnitPriceCents?: number;
  itemId?: string;
  listId: string;
  origin?: string;
  quantity: number;
  restore?: boolean;
  unit?: string;
}

interface CreateShoppingListParams extends StockOwnerDatasourceParams {
  currency?: string;
  isDefault?: boolean;
  name: string;
}

// Spec 123.
interface CreateStockBrandDatasourceParams extends NewStockBrandDatasourceParams {
  itemId: string;
}

interface CreateStockCategoryDatasourceParams extends StockOwnerDatasourceParams {
  color: string;
  financeCategoryId?: string;
  icon: string;
  name: string;
  parentId?: string;
}

interface CreateStockDatasourceParams extends StockOwnerDatasourceParams {
  brand?: NewStockBrandDatasourceParams;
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

interface CreateStockLocationDatasourceParams extends StockOwnerDatasourceParams {
  color: string;
  icon: string;
  name: string;
  parentId?: string;
}

interface CreateStockMovementDatasourceParams {
  // Spec 117: the gesture groups the movements of one quick action; the key makes a retry safe.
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
  newBrand?: NewStockBrandDatasourceParams;
  note?: string;
  purchaseDate?: Date;
  quantity?: number;
  reason?: string;
  target?: string;
  type: string;
  unitPriceCents?: number;
}

// Spec 125 FR 24: the chosen suggestion keys (omitted = all).
interface CreateStockSuggestionsDatasourceParams extends StockOwnerDatasourceParams {
  keys?: string[];
}

interface DismissLeftoverDatasourceParams {
  dismissed: boolean;
  lotId: string;
}

interface DismissStockGroupDatasourceParams {
  key: string;
  ownerId: string;
}

interface GetConsumptionWeeksDatasourceParams {
  itemId: string;
}

interface GetShoppingListsParams {
  includeArchived?: boolean;
  ownerId?: string;
}

interface GetStockCatalogDatasourceParams {
  includeArchived?: boolean;
  owner?: string;
  ownerId?: string;
}

interface GetStockMovementsDatasourceParams {
  cursor?: string;
  itemId: string;
}

interface GetWasteDatasourceParams {
  // Every item of the month ("Ver mais") instead of the top 5.
  all?: boolean;
  // `YYYY-MM`; absent = the current month.
  month?: string;
  // Absent = every readable owner ("Todas").
  ownerId?: string;
}

interface MergeStockItemsDatasourceParams {
  idealQuantity?: null | number;
  minQuantity?: null | number;
  name?: string;
  sourceItemIds: string[];
  targetItemId: string;
}

// Spec 133 FR 3: the first brand of the item (the "Sem marca" brand when absent).
interface NewStockBrandDatasourceParams {
  barcode?: string;
  description?: string;
  estimatedUnitPriceCents?: number;
  name: string;
}

interface OwnerChangePreviewDatasourceParams extends StockOwnerDatasourceParams {
  itemId: string;
}

interface SplitStockBrandDatasourceParams extends StockBrandRefDatasourceParams {
  name?: string;
}

interface StockBrandRefDatasourceParams {
  brandId: string;
  itemId: string;
}

interface StockGestureDatasourceParams {
  clientId?: string;
  gestureId: string;
}

interface StockGestureExpirationDatasourceParams extends StockGestureDatasourceParams {
  expirationDate: Date;
}

interface StockOwnerDatasourceParams {
  owner: string;
  ownerId: string;
}

// Spec 121: exactly one of `barcode` / `name`.
interface SuggestStockItemDatasourceParams extends StockOwnerDatasourceParams {
  barcode?: string;
  name?: string;
}

// Without an owner the search covers every owner the user can write (quick add, spec 117).
interface SuggestStockItemsDatasourceParams {
  owner?: string;
  ownerId?: string;
  q: string;
}

interface UpdateShoppingListParams {
  currency?: string;
  id: string;
  isDefault?: boolean;
  name?: string;
  status?: string;
}

interface UpdateShoppingListRowParams {
  description?: string;
  estimatedUnitPriceCents?: null | number;
  id: string;
  quantity?: number;
  unit?: string;
}

// `undefined` = unchanged, `null` clears.
interface UpdateStockBrandDatasourceParams extends StockBrandRefDatasourceParams {
  addBarcodes?: string[];
  archived?: boolean;
  description?: null | string;
  estimatedUnitPriceCents?: null | number;
  name?: string;
  notes?: null | string;
  removeBarcodes?: string[];
}

interface UpdateStockCategoryDatasourceParams {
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

interface UpdateStockDatasourceParams {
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
  quickStep?: null | number;
  shoppingListId?: null | string;
  stockOnly?: boolean;
  unit?: string;
  warnDaysClosed?: number;
  warnDaysOpened?: number;
}

interface UpdateStockLocationDatasourceParams {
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
  AddShoppingListRowParams,
  CreateShoppingListParams,
  CreateStockBrandDatasourceParams,
  CreateStockCategoryDatasourceParams,
  CreateStockDatasourceParams,
  CreateStockLocationDatasourceParams,
  CreateStockMovementDatasourceParams,
  CreateStockSuggestionsDatasourceParams,
  DismissLeftoverDatasourceParams,
  DismissStockGroupDatasourceParams,
  GetConsumptionWeeksDatasourceParams,
  GetShoppingListsParams,
  GetStockCatalogDatasourceParams,
  GetStockMovementsDatasourceParams,
  GetWasteDatasourceParams,
  MergeStockItemsDatasourceParams,
  NewStockBrandDatasourceParams,
  OwnerChangePreviewDatasourceParams,
  SplitStockBrandDatasourceParams,
  StockBrandRefDatasourceParams,
  StockOwnerDatasourceParams,
  SuggestStockItemDatasourceParams,
  SuggestStockItemsDatasourceParams,
  UpdateShoppingListParams,
  UpdateShoppingListRowParams,
  UpdateStockBrandDatasourceParams,
  UpdateStockCategoryDatasourceParams,
  UpdateStockDatasourceParams,
  UpdateStockLocationDatasourceParams,
};
