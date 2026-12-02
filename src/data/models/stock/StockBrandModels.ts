import {
  StockBrandPrices,
  StockGroupSuggestion,
} from "@domain/entities/stock/StockBrandEntity";
import { optionalDay } from "@domain/entities/stock/stockDay";

type Json = Record<string, unknown>;

// `GET /stock/items/:id/brand-prices` (spec 133 FR 26).
export function parseBrandPrices(data: Json): StockBrandPrices[] {
  return ((data.brands as Json[] | undefined) ?? []).map((brand) => ({
    brandId: brand.brandId as string,
    cheapest: brand.cheapest === true,
    lastPurchaseDate: optionalDay(brand.lastPurchaseDate),
    markets: ((brand.markets as Json[] | undefined) ?? []).map((market) => ({
      latest: toPoint(market.latest),
      marketId: market.marketId as string,
      marketName: market.marketName as string,
      series: ((market.series as undefined | unknown[]) ?? []).map(toPoint),
    })),
    series: ((brand.series as undefined | unknown[]) ?? []).map(toPoint),
  }));
}

// `GET /stock/items/group-suggestions` (spec 133 FR 31).
export function parseGroupSuggestions(data: Json): StockGroupSuggestion[] {
  return ((data.groups as Json[] | undefined) ?? []).map((group) => ({
    idealQuantity: optionalNumber(group.idealQuantity),
    items: ((group.items as Json[] | undefined) ?? []).map((item) => ({
      id: item.id as string,
      idealQuantity: optionalNumber(item.idealQuantity),
      minQuantity: optionalNumber(item.minQuantity),
      name: item.name as string,
      quantity: item.quantity as number,
      unit: item.unit as string,
    })),
    key: group.key as string,
    minQuantity: optionalNumber(group.minQuantity),
    suggestedName: group.suggestedName as string,
    sumIdealQuantity: optionalNumber(group.sumIdealQuantity),
    sumMinQuantity: optionalNumber(group.sumMinQuantity),
  }));
}

function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

function toPoint(value: unknown) {
  const point = value as Json;

  return {
    date: optionalDay(point.date) as Date,
    unitPriceCents: point.unitPriceCents as number,
  };
}
