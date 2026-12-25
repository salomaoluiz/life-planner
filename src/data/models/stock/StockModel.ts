import StockLotModel from "@data/models/stock/StockLotModel";
import StockRoutineModel from "@data/models/stock/StockRoutineModel";
import {
  StockBrandEntity,
  StockNextLot,
} from "@domain/entities/stock/StockBrandEntity";
import { formatDay, optionalDay } from "@domain/entities/stock/stockDay";
import {
  StockForecast,
  StockForecastRow,
  StockLeftover,
  StockWaste90d,
} from "@domain/entities/stock/StockEntity";
import { StockRoutineTask } from "@domain/entities/stock/StockRoutineEntities";

interface CategoryRef {
  archived: boolean;
  id: string;
  name: string;
  path: string;
}

interface IStockModel {
  brands?: StockBrandEntity[];
  category?: CategoryRef;
  categoryId?: string;
  createdAt?: Date;
  description: string;
  effectiveShoppingListId?: string;
  expirationStatus: string;
  forecast?: StockForecast;
  forecastRow?: StockForecastRow;
  hasExpiredLot: boolean;
  hasForecastRow?: boolean;
  hasOpenLot: boolean;
  id: string;
  idealQuantity?: number;
  leftover?: StockLeftover;
  location?: LocationRef;
  locationId?: string;
  lots?: StockLotModel[];
  minQuantity?: number;
  nearestExpiration?: Date;
  needsRestock: boolean;
  nextLot?: StockNextLot;
  notes?: string;
  openedShelfLifeDays?: number;
  owner: string;
  ownerId: string;
  quantity: number;
  quickStep?: number;
  restockQuantity: number;
  routineTaskCount?: number;
  routineTasks?: StockRoutineTask[];
  shoppingListId?: string;
  stockOnly: boolean;
  unit: string;
  warnDaysClosed: number;
  warnDaysOpened: number;
  waste90d?: StockWaste90d;
}

interface LocationRef {
  archived: boolean;
  id: string;
  name: string;
}

class StockModel implements IStockModel {
  brands?: StockBrandEntity[];
  category?: CategoryRef;
  categoryId?: string;
  createdAt?: Date;
  description: string;
  effectiveShoppingListId?: string;
  expirationStatus: string;
  forecast?: StockForecast;
  forecastRow?: StockForecastRow;
  hasExpiredLot: boolean;
  hasForecastRow?: boolean;
  hasOpenLot: boolean;
  id: string;
  idealQuantity?: number;
  leftover?: StockLeftover;
  location?: LocationRef;
  locationId?: string;
  lots?: StockLotModel[];
  minQuantity?: number;
  nearestExpiration?: Date;
  needsRestock: boolean;
  nextLot?: StockNextLot;
  notes?: string;
  openedShelfLifeDays?: number;
  owner: string;
  ownerId: string;
  quantity: number;
  quickStep?: number;
  restockQuantity: number;
  routineTaskCount?: number;
  routineTasks?: StockRoutineTask[];
  shoppingListId?: string;
  stockOnly: boolean;
  unit: string;
  warnDaysClosed: number;
  warnDaysOpened: number;
  waste90d?: StockWaste90d;

  constructor(params: IStockModel) {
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

  // API shape (camelCase, calendar days, `null` for absent optionals). Also what the repository cache stores.
  static fromJSON(data: Record<string, unknown>): StockModel {
    const lots = data.lots as Record<string, unknown>[] | undefined;

    return new StockModel({
      brands: parseBrands(data.brands),
      category: (data.category as CategoryRef | null) ?? undefined,
      categoryId: optionalString(data.categoryId),
      createdAt: optionalTimestamp(data.createdAt),
      description: data.description as string,
      effectiveShoppingListId: optionalString(data.effectiveShoppingListId),
      expirationStatus: data.expirationStatus as string,
      forecast: parseForecast(data.forecast),
      forecastRow: parseForecastRow(data.forecastRow),
      hasExpiredLot: data.hasExpiredLot === true,
      hasForecastRow: data.hasForecastRow === true,
      hasOpenLot: data.hasOpenLot as boolean,
      id: data.id as string,
      idealQuantity: optionalNumber(data.idealQuantity),
      leftover: parseLeftover(data.leftover),
      location: (data.location as LocationRef | null) ?? undefined,
      locationId: optionalString(data.locationId),
      lots: lots?.map((lot) => StockLotModel.fromJSON(lot)),
      minQuantity: optionalNumber(data.minQuantity),
      nearestExpiration: optionalDay(data.nearestExpiration),
      needsRestock: data.needsRestock as boolean,
      nextLot: parseNextLot(data.nextLot),
      notes: optionalString(data.notes),
      openedShelfLifeDays: optionalNumber(data.openedShelfLifeDays),
      owner: data.owner as string,
      ownerId: data.ownerId as string,
      quantity: data.quantity as number,
      quickStep: optionalNumber(data.quickStep),
      restockQuantity: data.restockQuantity as number,
      routineTaskCount: optionalNumber(data.routineTaskCount),
      routineTasks: Array.isArray(data.routineTasks)
        ? StockRoutineModel.toRoutineTasks(data.routineTasks)
        : undefined,
      shoppingListId: optionalString(data.shoppingListId),
      stockOnly: data.stockOnly as boolean,
      unit: data.unit as string,
      warnDaysClosed: data.warnDaysClosed as number,
      warnDaysOpened: data.warnDaysOpened as number,
      waste90d: parseWaste90d(data.waste90d),
    });
  }

  // The list carries no lots: only the list is cached.
  toJSON() {
    return {
      brands: (this.brands ?? []).map((brand) => ({
        archived: brand.archived,
        barcodes: brand.barcodes,
        description: brand.description ?? null,
        estimatedUnitPriceCents: brand.estimatedUnitPriceCents ?? null,
        id: brand.id,
        isDefault: brand.isDefault,
        name: brand.name,
        notes: brand.notes ?? null,
        quantity: brand.quantity ?? 0,
      })),
      category: this.category ?? null,
      categoryId: this.categoryId ?? null,
      createdAt: this.createdAt?.toISOString() ?? null,
      description: this.description,
      effectiveShoppingListId: this.effectiveShoppingListId ?? null,
      expirationStatus: this.expirationStatus,
      forecast: this.forecast
        ? {
            computedOn: this.forecast.computedOn
              ? formatDay(this.forecast.computedOn)
              : null,
            dailyRate: this.forecast.dailyRate,
            emptyDate: this.forecast.emptyDate
              ? formatDay(this.forecast.emptyDate)
              : null,
            minDate: this.forecast.minDate
              ? formatDay(this.forecast.minDate)
              : null,
            status: this.forecast.status,
            weeklyRate: this.forecast.weeklyRate,
          }
        : null,
      forecastRow: this.forecastRow ?? null,
      hasExpiredLot: this.hasExpiredLot,
      hasForecastRow: this.hasForecastRow,
      hasOpenLot: this.hasOpenLot,
      id: this.id,
      idealQuantity: this.idealQuantity ?? null,
      leftover: this.leftover
        ? {
            date: formatDay(this.leftover.date),
            lotId: this.leftover.lotId,
            quantity: this.leftover.quantity,
          }
        : null,
      location: this.location ?? null,
      locationId: this.locationId ?? null,
      minQuantity: this.minQuantity ?? null,
      nearestExpiration: this.nearestExpiration
        ? formatDay(this.nearestExpiration)
        : null,
      needsRestock: this.needsRestock,
      nextLot: this.nextLot
        ? {
            brandId: this.nextLot.brandId,
            expirationDate: this.nextLot.expirationDate
              ? formatDay(this.nextLot.expirationDate)
              : null,
            lotId: this.nextLot.lotId,
            openedAt: this.nextLot.openedAt
              ? formatDay(this.nextLot.openedAt)
              : null,
          }
        : null,
      notes: this.notes ?? null,
      openedShelfLifeDays: this.openedShelfLifeDays ?? null,
      owner: this.owner,
      ownerId: this.ownerId,
      quantity: this.quantity,
      quickStep: this.quickStep ?? null,
      restockQuantity: this.restockQuantity,
      shoppingListId: this.shoppingListId ?? null,
      stockOnly: this.stockOnly,
      unit: this.unit,
      warnDaysClosed: this.warnDaysClosed,
      warnDaysOpened: this.warnDaysOpened,
    };
  }
}

export function parseBrands(value: unknown): StockBrandEntity[] {
  return ((value as null | Record<string, unknown>[] | undefined) ?? []).map(
    (brand) => ({
      archived: brand.archived === true,
      barcodes: Array.isArray(brand.barcodes)
        ? (brand.barcodes as string[])
        : [],
      description: optionalString(brand.description),
      estimatedUnitPriceCents: optionalNumber(brand.estimatedUnitPriceCents),
      id: brand.id as string,
      isDefault: brand.isDefault === true,
      name: brand.name as string,
      notes: optionalString(brand.notes),
      quantity: optionalNumber(brand.quantity),
    }),
  );
}

function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function optionalTimestamp(value: unknown): Date | undefined {
  return typeof value === "string" ? new Date(value) : undefined;
}

function parseForecast(value: unknown): StockForecast | undefined {
  const data = value as null | Record<string, unknown> | undefined;

  if (!data) {
    return undefined;
  }

  return {
    computedOn: optionalDay(data.computedOn),
    dailyRate: (data.dailyRate as number | undefined) ?? 0,
    emptyDate: optionalDay(data.emptyDate),
    minDate: optionalDay(data.minDate),
    status: parseForecastStatus(data.status),
    weeklyRate: (data.weeklyRate as number | undefined) ?? 0,
  };
}

const FORECAST_STATUSES: StockForecast["status"][] = [
  "INSUFFICIENT_DATA",
  "NO_CONSUMPTION",
  "OK",
  "SCHEDULED",
];

function parseForecastRow(value: unknown): StockForecastRow | undefined {
  const data = value as null | Record<string, unknown> | undefined;

  return data
    ? {
        listId: data.listId as string,
        listName: optionalString(data.listName),
        quantity: data.quantity as number,
      }
    : undefined;
}

// A status this app does not know reads as "no consumption" (no forecast block), never as a crash.
function parseForecastStatus(value: unknown): StockForecast["status"] {
  return FORECAST_STATUSES.includes(value as StockForecast["status"])
    ? (value as StockForecast["status"])
    : "NO_CONSUMPTION";
}

function parseLeftover(value: unknown): StockLeftover | undefined {
  const data = value as null | Record<string, unknown> | undefined;
  const date = data ? optionalDay(data.date) : undefined;

  return data && date
    ? { date, lotId: data.lotId as string, quantity: data.quantity as number }
    : undefined;
}

function parseNextLot(value: unknown): StockNextLot | undefined {
  const data = value as null | Record<string, unknown> | undefined;

  return data
    ? {
        brandId: data.brandId as string,
        expirationDate: optionalDay(data.expirationDate),
        lotId: data.lotId as string,
        openedAt: optionalDay(data.openedAt),
      }
    : undefined;
}

function parseWaste90d(value: unknown): StockWaste90d | undefined {
  const data = value as null | Record<string, unknown> | undefined;

  return data
    ? {
        count: data.count as number,
        mainReason: data.mainReason as string,
        quantity: data.quantity as number,
        totals: (
          (data.totals as Record<string, unknown>[] | undefined) ?? []
        ).map((total) => ({
          currency: total.currency as string,
          valueCents: total.valueCents as number,
        })),
      }
    : undefined;
}

export default StockModel;
