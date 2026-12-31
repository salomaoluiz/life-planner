import { StockBrandEntity } from "@domain/entities/stock/StockBrandEntity";
import StockEntity, {
  StockExpirationStatus,
  StockOwners,
  StockUnits,
} from "@domain/entities/stock/StockEntity";
import StockLotEntity from "@domain/entities/stock/StockLotEntity";

class StockEntityFixture {
  value = {} as StockEntity;

  build() {
    return { ...this.value };
  }

  reset() {
    this.value = {} as StockEntity;
    return this;
  }

  // Spec 133: brands live on the brand level; these builders keep the readable shape of the old fixtures.
  withBarcode(barcode: string) {
    const [first, ...rest] = this.value.brands ?? [];

    this.value.brands = [
      { ...(first ?? defaultBrand()), barcodes: [barcode] },
      ...rest,
    ];
    return this;
  }

  withBrand(brand: string) {
    const [first, ...rest] = this.value.brands ?? [];

    this.value.brands = [
      { ...(first ?? defaultBrand()), isDefault: false, name: brand },
      ...rest,
    ];
    return this;
  }

  withBrands(brands: StockBrandEntity[]) {
    this.value.brands = brands;
    return this;
  }

  withDefault() {
    this.value = {
      brands: [defaultBrand()],
      category: undefined,
      categoryId: undefined,
      description: "Product Description",
      expirationStatus: StockExpirationStatus.NONE,
      hasExpiredLot: false,
      hasForecastRow: false,
      hasOpenLot: false,
      id: "c6d76166-e7f3-4823-bd5b-f8bbd33912ac",
      idealQuantity: undefined,
      location: undefined,
      locationId: undefined,
      lots: [],
      minQuantity: undefined,
      nearestExpiration: undefined,
      needsRestock: false,
      notes: undefined,
      openedShelfLifeDays: undefined,
      owner: StockOwners.USER,
      ownerId: "c6d76166-e7f3-4823-bd5b-f8bbd33912ac",
      quantity: 10,
      quickStep: undefined,
      restockQuantity: 1,
      routineTaskCount: 0,
      routineTasks: [],
      stockOnly: false,
      unit: StockUnits.UNIT,
      warnDaysClosed: 7,
      warnDaysOpened: 1,
    };
    return this;
  }

  withDescription(description: string) {
    this.value.description = description;
    return this;
  }

  withExpirationStatus(status: StockExpirationStatus) {
    this.value.expirationStatus = status;
    return this;
  }

  withForecast(forecast: NonNullable<StockEntity["forecast"]>) {
    this.value.forecast = forecast;
    return this;
  }

  withForecastRow(hasForecastRow = true) {
    this.value.hasForecastRow = hasForecastRow;
    return this;
  }

  withId(id: string) {
    this.value.id = id;
    return this;
  }

  withLeftover(leftover: NonNullable<StockEntity["leftover"]>) {
    this.value.leftover = leftover;
    return this;
  }

  withLots(lots: StockLotEntity[]) {
    this.value.lots = lots;
    return this;
  }

  withNearestExpiration(date: Date) {
    this.value.nearestExpiration = date;
    return this;
  }

  withNeedsRestock(needsRestock = true) {
    this.value.needsRestock = needsRestock;
    return this;
  }

  withNotes(notes: string) {
    this.value.notes = notes;
    return this;
  }

  withOwner(owner: StockOwners) {
    this.value.owner = owner;
    return this;
  }

  withOwnerId(ownerId: string) {
    this.value.ownerId = ownerId;
    return this;
  }

  withQuantity(quantity: number) {
    this.value.quantity = quantity;
    return this;
  }

  withUnit(unit: StockUnits) {
    this.value.unit = unit;
    return this;
  }
}

function defaultBrand(): StockBrandEntity {
  return {
    archived: false,
    barcodes: [],
    id: "brand-default",
    isDefault: true,
    name: "Sem marca",
  };
}

export default StockEntityFixture;
