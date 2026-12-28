import FinancialInboxModel from "@data/models/financial/FinancialInboxModel";
import { FinancialInboxDatasource } from "@data/repositories/repos/financial/inbox/inboxDatasource";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financialApiError";
import toOwnerQuery from "../../ownerQuery";

export type Params = Parameters<FinancialInboxDatasource["getItems"]>[0];
export type Response = ReturnType<FinancialInboxDatasource["getItems"]>;

async function getItems(params: Params): Response {
  // Without an explicit owner filter the API would return every readable owner (archived families included).
  if (params.ownerIds.length === 0) {
    return { count: 0, items: [], upcomingOrigins: [] };
  }

  try {
    const data = await api.get<Record<string, unknown>>(
      `/v1/finance/inbox${toOwnerQuery(params.ownerIds)}`,
    );

    return FinancialInboxModel.listFromJSON(data);
  } catch (error) {
    return handleFinancialApiError(error, {
      datasource: "FinancialInboxDatasource - getItems",
      ownerIds: params.ownerIds,
    });
  }
}

export default getItems;
