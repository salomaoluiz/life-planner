import FinancialInboxUpcomingModel from "@data/models/financial/FinancialInboxUpcomingModel";
import { FinancialInboxDatasource } from "@data/repositories/repos/financial/inbox/inboxDatasource";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financialApiError";

export type Params = Parameters<FinancialInboxDatasource["getUpcoming"]>[0];
export type Response = ReturnType<FinancialInboxDatasource["getUpcoming"]>;

// Spec 172: the computed "To record" items of the 12 months after the current one.
async function getUpcoming(params: Params): Response {
  // Without an explicit owner filter the API would return every readable owner (archived families included).
  if (params.ownerIds.length === 0) {
    return FinancialInboxUpcomingModel.empty();
  }

  try {
    const query = new URLSearchParams();

    params.ownerIds.forEach((id) => query.append("ownerId", id));
    if (params.months) {
      query.append("months", String(params.months));
    }
    if (params.source) {
      query.append("source", params.source);
    }
    if (params.originId) {
      query.append("originId", params.originId);
    }
    if (params.locale) {
      query.append("locale", params.locale);
    }

    const data = await api.get<Record<string, unknown>>(
      `/v1/finance/inbox/upcoming?${query.toString()}`,
    );

    return FinancialInboxUpcomingModel.fromJSON(data);
  } catch (error) {
    return handleFinancialApiError(error, {
      datasource: "FinancialInboxDatasource - getUpcoming",
      ownerIds: params.ownerIds,
    });
  }
}

export default getUpcoming;
