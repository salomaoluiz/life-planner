import FinancialInboxModel from "@data/models/financial/FinancialInboxModel";
import { FinancialInboxDatasource } from "@data/repositories/repos/financial/inbox/inboxDatasource";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financialApiError";
import toOwnerQuery from "../../ownerQuery";

export type Params = Parameters<FinancialInboxDatasource["getCount"]>[0];
export type Response = ReturnType<FinancialInboxDatasource["getCount"]>;

async function getCount(params: Params): Response {
  if (params.ownerIds.length === 0) {
    return 0;
  }

  try {
    const data = await api.get<Record<string, unknown>>(
      `/v1/finance/inbox/count${toOwnerQuery(params.ownerIds)}`,
    );

    return FinancialInboxModel.countFromJSON(data);
  } catch (error) {
    return handleFinancialApiError(error, {
      datasource: "FinancialInboxDatasource - getCount",
      ownerIds: params.ownerIds,
    });
  }
}

export default getCount;
