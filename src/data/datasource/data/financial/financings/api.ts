import FinancingModel from "@data/models/financial/FinancingModel";
import { FinancingDatasource } from "@data/repositories/repos/financial/financings/financingDatasource";
import { FinancingRefused } from "@domain/entities/errors";
import { FinancingRefusedCode } from "@domain/entities/errors/financial/FinancingRefused";
import { api as http } from "@infrastructure/api";

import handleFinancialApiError from "../financialApiError";
import toOwnerQuery from "../ownerQuery";

type Json = Record<string, unknown>;

// The first match wins: the "too low" message also names the installment.
const CODES: [string, FinancingRefusedCode][] = [
  ["FINANCING_INSTALLMENT_TOO_LOW", "FINANCING_INSTALLMENT_TOO_LOW"],
  ["minimum", "FINANCING_INSTALLMENT_TOO_LOW"],
  ["active BRL account", "FINANCING_ACCOUNT_INVALID"],
  ["active expense category", "FINANCING_CATEGORY_INVALID"],
  ["future", "FINANCING_DATE_IN_FUTURE"],
  ["paid off", "FINANCING_PAID_OFF"],
  ["installment", "FINANCING_TERM_INVALID"],
  ["first installment month", "FINANCING_TERM_INVALID"],
];

function context(params: { locale?: string; today: string }): string {
  return `today=${encodeURIComponent(params.today)}${
    params.locale ? `&locale=${encodeURIComponent(params.locale)}` : ""
  }`;
}

function fail(name: string, params: object, error: unknown): never {
  return handleFinancialApiError(
    error,
    { datasource: `FinancialFinancingDatasource - ${name}`, ...params },
    { unprocessable: (message) => refused(message) },
  );
}

function form<T extends { locale?: string; today: string }>(params: T) {
  const body: Partial<T> = { ...params };

  delete body.locale;
  delete body.today;

  return body;
}

function refused(message: string): FinancingRefused {
  const match = CODES.find(([text]) => message.includes(text));

  return new FinancingRefused(match?.[1]);
}

const financingApi: FinancingDatasource = {
  adjustBalance: async ({ id, locale, today, ...body }) => {
    try {
      return FinancingModel.detailFromJSON(
        await http.post<Json>(
          `/v1/finance/financings/${id}/balance-adjustments?${context({ locale, today })}`,
          body,
        ),
      );
    } catch (error) {
      return fail("adjustBalance", { id }, error);
    }
  },
  amortize: async ({ id, locale, today, ...body }) => {
    try {
      return FinancingModel.amortizationFromJSON(
        await http.post<Json>(
          `/v1/finance/financings/${id}/amortizations?${context({ locale, today })}`,
          body,
        ),
      );
    } catch (error) {
      return fail("amortize", { id }, error);
    }
  },
  changeTerm: async ({ id, locale, today, ...body }) => {
    try {
      return FinancingModel.detailFromJSON(
        await http.post<Json>(
          `/v1/finance/financings/${id}/term?${context({ locale, today })}`,
          body,
        ),
      );
    } catch (error) {
      return fail("changeTerm", { id }, error);
    }
  },
  create: async (params) => {
    try {
      return FinancingModel.detailFromJSON(
        await http.post<Json>(
          `/v1/finance/financings?${context(params)}`,
          form(params),
        ),
      );
    } catch (error) {
      return fail("create", {}, error);
    }
  },
  delete: async ({ id, locale, today }) => {
    try {
      await http.delete(
        `/v1/finance/financings/${id}?${context({ locale, today })}`,
      );
    } catch (error) {
      return fail("delete", { id }, error);
    }
  },
  deleteEvent: async ({ eventId, id, locale, today }) => {
    try {
      return FinancingModel.detailFromJSON(
        await http.delete<Json>(
          `/v1/finance/financings/${id}/events/${eventId}?${context({ locale, today })}`,
        ),
      );
    } catch (error) {
      return fail("deleteEvent", { eventId, id }, error);
    }
  },
  get: async ({ id, locale, today }) => {
    try {
      return FinancingModel.detailResponseFromJSON(
        await http.get<Json>(
          `/v1/finance/financings/${id}?${context({ locale, today })}`,
        ),
      );
    } catch (error) {
      return fail("get", { id }, error);
    }
  },
  getHistory: async ({ cursor, id, locale, today }) => {
    try {
      return FinancingModel.historyFromJSON(
        await http.get<Json>(
          `/v1/finance/financings/${id}/history?${context({ locale, today })}${
            cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""
          }`,
        ),
      );
    } catch (error) {
      return fail("getHistory", { id }, error);
    }
  },
  list: async ({ locale, ownerIds, status, today }) => {
    // Without an explicit owner filter the API would return every readable owner (archived families included).
    if (ownerIds.length === 0) {
      return {
        items: [],
        totals: { balance: 0, interestPaidYear: 0, nextInstallments: 0 },
      };
    }

    try {
      const query = toOwnerQuery(ownerIds);

      return FinancingModel.listFromJSON(
        await http.get<Json>(
          `/v1/finance/financings${query}${query ? "&" : "?"}status=${status}&${context({ locale, today })}`,
        ),
      );
    } catch (error) {
      return fail("list", { ownerIds }, error);
    }
  },
  preview: async (params) => {
    try {
      return FinancingModel.previewFromJSON(
        await http.post<Json>(
          `/v1/finance/financings/preview?${context(params)}`,
          form(params),
        ),
      );
    } catch (error) {
      return fail("preview", {}, error);
    }
  },
  simulate: async ({ id, locale, today, ...body }) => {
    try {
      return FinancingModel.simulationFromJSON(
        await http.post<Json>(
          `/v1/finance/financings/${id}/simulate?${context({ locale, today })}`,
          body,
        ),
      );
    } catch (error) {
      return fail("simulate", { id }, error);
    }
  },
  unlinkTransaction: async ({ today, transactionId }) => {
    try {
      await http.patch(
        `/v1/finance/transactions/${transactionId}?today=${encodeURIComponent(today)}`,
        { financingId: null },
      );
    } catch (error) {
      return fail("unlinkTransaction", { transactionId }, error);
    }
  },
  update: async ({ id, locale, today, ...body }) => {
    try {
      return FinancingModel.detailFromJSON(
        await http.patch<Json>(
          `/v1/finance/financings/${id}?${context({ locale, today })}`,
          body,
        ),
      );
    } catch (error) {
      return fail("update", { id }, error);
    }
  },
};

export default financingApi;
