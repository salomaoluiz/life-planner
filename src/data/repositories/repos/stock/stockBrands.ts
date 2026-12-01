import { Datasources } from "@data/datasource";
import { StockRepository } from "@domain/repositories/stock";
import cache, { CacheStringKeys } from "@infrastructure/cache";

import { toStockEntity } from "./toStockEntity";

export async function createStockBrand(
  params: Parameters<StockRepository["createStockBrand"]>[0],
  datasources: Datasources,
) {
  const { ownerId, ...brand } = params;
  const item = await datasources.stockDatasource.createStockBrand(brand);

  invalidate(ownerId);

  return toStockEntity(item);
}

export async function deleteStockBrand(
  params: Parameters<StockRepository["deleteStockBrand"]>[0],
  datasources: Datasources,
) {
  const { ownerId, ...ref } = params;
  const item = await datasources.stockDatasource.deleteStockBrand(ref);

  invalidate(ownerId);

  return toStockEntity(item);
}

export async function dismissStockGroup(
  params: Parameters<StockRepository["dismissStockGroup"]>[0],
  datasources: Datasources,
) {
  await datasources.stockDatasource.dismissStockGroup(params);
}

export async function getStockBrandPrices(
  itemId: string,
  datasources: Datasources,
) {
  return datasources.stockDatasource.getStockBrandPrices(itemId);
}

export async function getStockGroupSuggestions(
  ownerId: string,
  datasources: Datasources,
) {
  return datasources.stockDatasource.getStockGroupSuggestions(ownerId);
}

export async function mergeStockItems(
  params: Parameters<StockRepository["mergeStockItems"]>[0],
  datasources: Datasources,
) {
  const { ownerId, ...merge } = params;
  const item = await datasources.stockDatasource.mergeStockItems(merge);

  invalidate(ownerId);

  return toStockEntity(item);
}

export async function splitStockBrand(
  params: Parameters<StockRepository["splitStockBrand"]>[0],
  datasources: Datasources,
) {
  const { ownerId, ...split } = params;
  const result = await datasources.stockDatasource.splitStockBrand(split);

  invalidate(ownerId);

  return {
    created: toStockEntity(result.created),
    source: toStockEntity(result.source),
  };
}

export async function updateStockBrand(
  params: Parameters<StockRepository["updateStockBrand"]>[0],
  datasources: Datasources,
) {
  const { ownerId, ...brand } = params;
  const item = await datasources.stockDatasource.updateStockBrand(brand);

  invalidate(ownerId);

  return toStockEntity(item);
}

// Every brand write changes the item (brands, lots, totals), so the cached list of its owner is dropped.
function invalidate(ownerId: string) {
  cache.invalidate(CacheStringKeys.CACHE_STOCK_DATA, { uniqueId: ownerId });
}
