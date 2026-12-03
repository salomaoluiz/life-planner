import {
  parseClosedPurchase,
  parseClosePreview,
  parseItemPrices,
  parseListPurchases,
  parseMarket,
  parsePendingPurchases,
  parsePurchase,
  parsePurchaseRowByCode,
  parsePurchaseRowResult,
  parsePurchaseView,
} from "@data/models/stock/PurchaseModels";
import { StockDatasource } from "@data/repositories/repos/stock/stockDatasource";
import { api } from "@infrastructure/api";
import { getDeviceId } from "@infrastructure/deviceId";

import handleStockApiError from "./stockApiError";

type Record_ = Record<string, unknown>;

const id_ = encodeURIComponent;

function keyed(clientId?: string): Record<string, string> | undefined {
  return clientId ? { "Idempotency-Key": clientId } : undefined;
}

function suffix(query: URLSearchParams): string {
  const text = query.toString();

  return text ? `?${text}` : "";
}

// Spec 120 §7: markets, purchases, rows, closing and prices. Writes that can be queued carry the `Idempotency-Key`.
export const purchaseApiDatasource: Pick<
  StockDatasource,
  | "addPurchaseRowByCode"
  | "changePurchaseStatus"
  | "clearClosingDraft"
  | "closePurchase"
  | "closingLock"
  | "createMarket"
  | "deleteClosedPurchase"
  | "deletePurchaseRow"
  | "getClosePreview"
  | "getItemPrices"
  | "getListPurchases"
  | "getMarkets"
  | "getPendingPurchases"
  | "getPurchase"
  | "mergePurchase"
  | "saveClosingDraft"
  | "startPurchase"
  | "updateClosedPurchase"
  | "upsertPurchaseRow"
> = {
  async addPurchaseRowByCode({ clientId, code, purchaseId }) {
    try {
      return parsePurchaseRowByCode(
        await api.post<Record_>(
          `/v1/stock/purchases/${id_(purchaseId)}/rows/by-code`,
          { code },
          keyed(clientId),
        ),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - addPurchaseRowByCode",
        purchaseId,
      });
    }
  },

  async changePurchaseStatus({ action, clientId, id }) {
    try {
      return parsePurchase(
        await api.post<Record_>(
          `/v1/stock/purchases/${id_(id)}/${action.toLowerCase()}`,
          undefined,
          keyed(clientId),
        ),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - changePurchaseStatus",
        id,
      });
    }
  },

  async clearClosingDraft(id) {
    try {
      await api.delete(`/v1/stock/purchases/${id_(id)}/closing/draft`);
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - clearClosingDraft",
        id,
      });
    }
  },

  async closePurchase({ clientId, id, ...body }) {
    try {
      return parseClosedPurchase(
        await api.post<Record_>(
          `/v1/stock/purchases/${id_(id)}/close`,
          body,
          keyed(clientId),
        ),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - closePurchase",
        id,
      });
    }
  },

  async closingLock({ id, release, takeOver }) {
    try {
      // Spec 138 FR 8: the install id lets the same user's other device see that the lock moved.
      const headers = { "X-Device-Id": getDeviceId() };

      if (release) {
        await api.delete(
          `/v1/stock/purchases/${id_(id)}/closing`,
          undefined,
          headers,
        );
      } else {
        await api.post(
          `/v1/stock/purchases/${id_(id)}/closing`,
          takeOver ? { takeOver: true } : undefined,
          headers,
        );
      }
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - closingLock",
        id,
      });
    }
  },

  async createMarket(params) {
    try {
      return parseMarket(await api.post<Record_>("/v1/stock/markets", params));
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - createMarket",
        ownerId: params.ownerId,
      });
    }
  },

  async deleteClosedPurchase(id) {
    try {
      const data = await api.delete<{
        keptRows: Array<{ description: string; rowId: string }>;
      }>(`/v1/stock/purchases/${id_(id)}`);

      return data.keptRows ?? [];
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - deleteClosedPurchase",
        id,
      });
    }
  },

  async deletePurchaseRow({ clientId, purchaseId, rowId }) {
    try {
      await api.delete(
        `/v1/stock/purchases/${id_(purchaseId)}/rows/${id_(rowId)}`,
        undefined,
        keyed(clientId),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - deletePurchaseRow",
        purchaseId,
        rowId,
      });
    }
  },

  async getClosePreview({ id, receiptTotalCents }) {
    try {
      const query = receiptTotalCents
        ? `?receiptTotalCents=${receiptTotalCents}`
        : "";

      return parseClosePreview(
        await api.get<Record_>(
          `/v1/stock/purchases/${id_(id)}/close-preview${query}`,
        ),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - getClosePreview",
        id,
      });
    }
  },

  async getItemPrices({ cursor, itemId, marketId }) {
    try {
      const query = new URLSearchParams();

      if (marketId) {
        query.set("marketId", marketId);
      }
      if (cursor) {
        query.set("cursor", cursor);
      }

      return parseItemPrices(
        await api.get<Record_>(
          `/v1/stock/items/${id_(itemId)}/prices${suffix(query)}`,
        ),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - getItemPrices",
        itemId,
      });
    }
  },

  async getListPurchases({ closed, cursor, listId }) {
    try {
      const query = new URLSearchParams({
        status: closed ? "CLOSED" : "OPEN,ENDED",
      });

      if (cursor) {
        query.set("cursor", cursor);
      }

      return parseListPurchases(
        await api.get<Record_>(
          `/v1/stock/shopping-lists/${id_(listId)}/purchases?${query}`,
        ),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - getListPurchases",
        listId,
      });
    }
  },

  async getMarkets({ ownerId }) {
    try {
      const data = await api.get<{ items: Record_[] }>(
        `/v1/stock/markets${ownerId ? `?ownerId=${id_(ownerId)}` : ""}`,
      );

      return data.items.map(parseMarket);
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - getMarkets",
        ownerId,
      });
    }
  },

  async getPendingPurchases() {
    try {
      return parsePendingPurchases(
        await api.get<Record_>("/v1/stock/purchases/pending"),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - getPendingPurchases",
      });
    }
  },

  async getPurchase(id) {
    try {
      return parsePurchaseView(
        await api.get<Record_>(`/v1/stock/purchases/${id_(id)}`),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - getPurchase",
        id,
      });
    }
  },

  async mergePurchase({ id, targetId }) {
    try {
      return parsePurchase(
        await api.post<Record_>(
          `/v1/stock/purchases/${id_(id)}/merge-into/${id_(targetId)}`,
        ),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - mergePurchase",
        id,
      });
    }
  },

  async saveClosingDraft({ draft, id }) {
    try {
      await api.put(`/v1/stock/purchases/${id_(id)}/closing/draft`, draft);
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - saveClosingDraft",
        id,
      });
    }
  },

  async startPurchase(params) {
    try {
      return parsePurchase(
        await api.post<Record_>("/v1/stock/purchases", params),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - startPurchase",
        id: params.id,
      });
    }
  },

  async updateClosedPurchase({ id, ...body }) {
    try {
      return parsePurchase(
        await api.patch<Record_>(`/v1/stock/purchases/${id_(id)}`, body),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - updateClosedPurchase",
        id,
      });
    }
  },

  async upsertPurchaseRow({ clientId, purchaseId, rowId, ...body }) {
    try {
      return parsePurchaseRowResult(
        await api.put<Record_>(
          `/v1/stock/purchases/${id_(purchaseId)}/rows/${id_(rowId)}`,
          body,
          keyed(clientId),
        ),
      );
    } catch (error) {
      return handleStockApiError(error, {
        datasource: "StockDatasource - upsertPurchaseRow",
        purchaseId,
        rowId,
      });
    }
  },
};
