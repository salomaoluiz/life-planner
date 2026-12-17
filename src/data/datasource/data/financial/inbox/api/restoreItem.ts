import FinancialInboxModel from "@data/models/financial/FinancialInboxModel";
import { FinancialInboxDatasource } from "@data/repositories/repos/financial/inbox/inboxDatasource";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financialApiError";

export type Params = Parameters<FinancialInboxDatasource["restoreItem"]>[0];
export type Response = ReturnType<FinancialInboxDatasource["restoreItem"]>;

async function restoreItem(id: Params): Response {
  try {
    const data = await api.post<Record<string, unknown>>(
      `/v1/finance/inbox/${id}/restore`,
      {},
    );

    return FinancialInboxModel.fromJSON(data);
  } catch (error) {
    return handleFinancialApiError(error, {
      datasource: "FinancialInboxDatasource - restoreItem",
      id,
    });
  }
}

export default restoreItem;
