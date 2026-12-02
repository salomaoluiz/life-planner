import {
  parseBrandPrices,
  parseGroupSuggestions,
} from "@data/models/stock/StockBrandModels";
import StockModel from "@data/models/stock/StockModel";
import { StockDatasource } from "@data/repositories/repos/stock/stockDatasource";
import { formatDay } from "@domain/entities/stock/stockDay";
import { api } from "@infrastructure/api";

import handleStockApiError from "./stockApiError";

type Record_ = Record<string, unknown>;

export async function createStockBrand(
  params: Parameters<StockDatasource["createStockBrand"]>[0],
): ReturnType<StockDatasource["createStockBrand"]> {
  try {
    const { itemId, ...body } = params;

    return StockModel.fromJSON(
      await api.post<Record_>(`${itemPath(itemId)}/brands?${today()}`, body),
    );
  } catch (error) {
    return handleStockApiError(error, {
      datasource: "StockDatasource - createStockBrand",
      itemId: params.itemId,
    });
  }
}

export async function deleteStockBrand(
  params: Parameters<StockDatasource["deleteStockBrand"]>[0],
): ReturnType<StockDatasource["deleteStockBrand"]> {
  try {
    return StockModel.fromJSON(
      await api.delete<Record_>(
        `${itemPath(params.itemId)}/brands/${encodeURIComponent(params.brandId)}?${today()}`,
      ),
    );
  } catch (error) {
    return handleStockApiError(error, {
      datasource: "StockDatasource - deleteStockBrand",
      itemId: params.itemId,
    });
  }
}

export async function dismissStockGroup(
  params: Parameters<StockDatasource["dismissStockGroup"]>[0],
): ReturnType<StockDatasource["dismissStockGroup"]> {
  try {
    await api.post(
      `/v1/stock/items/group-suggestions/${encodeURIComponent(params.key)}/dismiss?ownerId=${encodeURIComponent(params.ownerId)}`,
      {},
    );
  } catch (error) {
    return handleStockApiError(error, {
      datasource: "StockDatasource - dismissStockGroup",
      ownerId: params.ownerId,
    });
  }
}

export async function getStockBrandPrices(
  itemId: string,
): ReturnType<StockDatasource["getStockBrandPrices"]> {
  try {
    return parseBrandPrices(
      await api.get<Record_>(`${itemPath(itemId)}/brand-prices?${today()}`),
    );
  } catch (error) {
    return handleStockApiError(error, {
      datasource: "StockDatasource - getStockBrandPrices",
      itemId,
    });
  }
}

export async function getStockGroupSuggestions(
  ownerId: string,
): ReturnType<StockDatasource["getStockGroupSuggestions"]> {
  try {
    return parseGroupSuggestions(
      await api.get<Record_>(
        `/v1/stock/items/group-suggestions?ownerId=${encodeURIComponent(ownerId)}`,
      ),
    );
  } catch (error) {
    return handleStockApiError(error, {
      datasource: "StockDatasource - getStockGroupSuggestions",
      ownerId,
    });
  }
}

export async function mergeStockItems(
  params: Parameters<StockDatasource["mergeStockItems"]>[0],
): ReturnType<StockDatasource["mergeStockItems"]> {
  try {
    const { targetItemId, ...body } = params;

    return StockModel.fromJSON(
      await api.post<Record_>(
        `${itemPath(targetItemId)}/merge?${today()}`,
        body,
      ),
    );
  } catch (error) {
    return handleStockApiError(error, {
      datasource: "StockDatasource - mergeStockItems",
      itemId: params.targetItemId,
    });
  }
}

export async function splitStockBrand(
  params: Parameters<StockDatasource["splitStockBrand"]>[0],
): ReturnType<StockDatasource["splitStockBrand"]> {
  try {
    const data = await api.post<{ created: Record_; source: Record_ }>(
      `${itemPath(params.itemId)}/brands/${encodeURIComponent(params.brandId)}/split?${today()}`,
      { name: params.name },
    );

    return {
      created: StockModel.fromJSON(data.created),
      source: StockModel.fromJSON(data.source),
    };
  } catch (error) {
    return handleStockApiError(error, {
      datasource: "StockDatasource - splitStockBrand",
      itemId: params.itemId,
    });
  }
}

export async function updateStockBrand(
  params: Parameters<StockDatasource["updateStockBrand"]>[0],
): ReturnType<StockDatasource["updateStockBrand"]> {
  try {
    const { brandId, itemId, ...body } = params;

    return StockModel.fromJSON(
      await api.patch<Record_>(
        `${itemPath(itemId)}/brands/${encodeURIComponent(brandId)}?${today()}`,
        body,
      ),
    );
  } catch (error) {
    return handleStockApiError(error, {
      datasource: "StockDatasource - updateStockBrand",
      itemId: params.itemId,
    });
  }
}

function itemPath(itemId: string) {
  return `/v1/stock/items/${encodeURIComponent(itemId)}`;
}

function today() {
  return `today=${formatDay(new Date())}`;
}
