import {
  StockBrandEntity,
  StockNextLot,
} from "@domain/entities/stock/StockBrandEntity";
import StockEntity, {
  StockCategoryRef,
  StockExpirationStatus,
  StockForecast,
  StockForecastRow,
  StockLeftover,
  StockLocationRef,
  StockOwners,
  StockUnits,
  StockWaste90d,
} from "@domain/entities/stock/StockEntity";
import StockLotEntity, {
  StockLotStatus,
} from "@domain/entities/stock/StockLotEntity";
import { StockRoutineTask } from "@domain/entities/stock/StockRoutineEntities";

export interface IStockDTO {
  brands: StockBrandEntity[];
  category?: StockCategoryRef;
  categoryId?: string;
  createdAt?: Date;
  description: string;
  effectiveShoppingListId?: string;
  expirationStatus: StockExpirationStatus;
  forecast?: StockForecast;
  forecastRow?: StockForecastRow;
  hasExpiredLot: boolean;
  hasForecastRow?: boolean;
  hasOpenLot: boolean;
  id: string;
  idealQuantity?: number;
  leftover?: StockLeftover;
  location?: StockLocationRef;
  locationId?: string;
  lots: StockLotDTO[];
  minQuantity?: number;
  nearestExpiration?: Date;
  needsRestock: boolean;
  nextLot?: StockNextLot;
  notes?: string;
  openedShelfLifeDays?: number;
  owner: StockOwners;
  ownerId: string;
  quantity: number;
  quickStep?: number;
  restockQuantity: number;
  // Spec 186: the routine tasks that take the item out (the detail read only).
  routineTaskCount?: number;
  routineTasks?: StockRoutineTask[];
  shoppingListId?: string;
  stockOnly: boolean;
  unit: StockUnits;
  warnDaysClosed: number;
  warnDaysOpened: number;
  waste90d?: StockWaste90d;
}

class StockDTO implements IStockDTO {
  brands: StockBrandEntity[];
  category?: StockCategoryRef;
  categoryId?: string;
  createdAt?: Date;
  description: string;
  effectiveShoppingListId?: string;
  expirationStatus: StockExpirationStatus;
  forecast?: StockForecast;
  forecastRow?: StockForecastRow;
  hasExpiredLot: boolean;
  hasForecastRow?: boolean;
  hasOpenLot: boolean;
  id: string;
  idealQuantity?: number;
  leftover?: StockLeftover;
  location?: StockLocationRef;
  locationId?: string;
  lots: StockLotDTO[];
  minQuantity?: number;
  nearestExpiration?: Date;
  needsRestock: boolean;
  nextLot?: StockNextLot;
  notes?: string;
  openedShelfLifeDays?: number;
  owner: StockOwners;
  ownerId: string;
  quantity: number;
  quickStep?: number;
  restockQuantity: number;
  // Spec 186: the routine tasks that take the item out (the detail read only).
  routineTaskCount?: number;
  routineTasks?: StockRoutineTask[];
  shoppingListId?: string;
  stockOnly: boolean;
  unit: StockUnits;
  warnDaysClosed: number;
  warnDaysOpened: number;
  waste90d?: StockWaste90d;

  constructor(params: IStockDTO) {
    this.brands = params.brands;
    this.category = params.category;
    this.categoryId = params.categoryId;
    this.createdAt = params.createdAt;
    this.description = params.description;
    this.effectiveShoppingListId = params.effectiveShoppingListId;
    this.expirationStatus = params.expirationStatus;
    this.forecast = params.forecast;
    this.forecastRow = params.forecastRow;
    this.hasExpiredLot = params.hasExpiredLot;
    this.hasForecastRow = params.hasForecastRow ?? false;
    this.hasOpenLot = params.hasOpenLot;
    this.id = params.id;
    this.idealQuantity = params.idealQuantity;
    this.leftover = params.leftover;
    this.location = params.location;
    this.locationId = params.locationId;
    this.lots = params.lots;
    this.minQuantity = params.minQuantity;
    this.nearestExpiration = params.nearestExpiration;
    this.needsRestock = params.needsRestock;
    this.nextLot = params.nextLot;
    this.notes = params.notes;
    this.openedShelfLifeDays = params.openedShelfLifeDays;
    this.owner = params.owner;
    this.ownerId = params.ownerId;
    this.quantity = params.quantity;
    this.quickStep = params.quickStep;
    this.restockQuantity = params.restockQuantity;
    this.routineTaskCount = params.routineTaskCount;
    this.routineTasks = params.routineTasks;
    this.shoppingListId = params.shoppingListId;
    this.stockOnly = params.stockOnly;
    this.unit = params.unit;
    this.warnDaysClosed = params.warnDaysClosed;
    this.warnDaysOpened = params.warnDaysOpened;
    this.waste90d = params.waste90d;
  }

  static fromEntity(entity: StockEntity) {
    return new StockDTO({
      brands: entity.brands,
      category: entity.category,
      categoryId: entity.categoryId,
      createdAt: entity.createdAt,
      description: entity.description,
      effectiveShoppingListId: entity.effectiveShoppingListId,
      expirationStatus: entity.expirationStatus,
      forecast: entity.forecast,
      forecastRow: entity.forecastRow,
      hasExpiredLot: entity.hasExpiredLot,
      hasForecastRow: entity.hasForecastRow,
      hasOpenLot: entity.hasOpenLot,
      id: entity.id,
      idealQuantity: entity.idealQuantity,
      leftover: entity.leftover,
      location: entity.location,
      locationId: entity.locationId,
      lots: entity.lots.map((lot) => StockLotDTO.fromEntity(lot)),
      minQuantity: entity.minQuantity,
      nearestExpiration: entity.nearestExpiration,
      needsRestock: entity.needsRestock,
      nextLot: entity.nextLot,
      notes: entity.notes,
      openedShelfLifeDays: entity.openedShelfLifeDays,
      owner: entity.owner,
      ownerId: entity.ownerId,
      quantity: entity.quantity,
      quickStep: entity.quickStep,
      restockQuantity: entity.restockQuantity,
      routineTaskCount: entity.routineTaskCount,
      routineTasks: entity.routineTasks,
      shoppingListId: entity.shoppingListId,
      stockOnly: entity.stockOnly,
      unit: entity.unit,
      warnDaysClosed: entity.warnDaysClosed,
      warnDaysOpened: entity.warnDaysOpened,
      waste90d: entity.waste90d,
    });
  }
}

export class StockLotDTO {
  constructor(
    readonly id: string,
    readonly quantity: number,
    readonly expirationStatus: StockLotStatus,
    readonly effectiveExpiration?: Date,
    readonly expirationDate?: Date,
    readonly openedAt?: Date,
    readonly purchaseDate?: Date,
    readonly unitPriceCents?: number,
    readonly currency?: string,
    readonly leftoverQuantity?: number,
    readonly leftoverDismissed: boolean = false,
    readonly brandId?: string,
  ) {}

  static fromEntity(entity: StockLotEntity) {
    return new StockLotDTO(
      entity.id,
      entity.quantity,
      entity.expirationStatus,
      entity.effectiveExpiration,
      entity.expirationDate,
      entity.openedAt,
      entity.purchaseDate,
      entity.unitPriceCents,
      entity.currency,
      entity.leftoverQuantity,
      entity.leftoverDismissed,
      entity.brandId,
    );
  }
}

export default StockDTO;
