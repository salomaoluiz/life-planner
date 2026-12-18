import FinancialInboxModel from "@data/models/financial/FinancialInboxModel";
import { FinancialInboxDatasource } from "@data/repositories/repos/financial/inbox/inboxDatasource";
import { InboxItemNotOpen } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financialApiError";

export type Params = Parameters<FinancialInboxDatasource["discardItem"]>[0];
export type Response = ReturnType<FinancialInboxDatasource["discardItem"]>;

async function discardItem(id: Params): Response {
  try {
    const data = await api.post<Record<string, unknown>>(
      `/v1/finance/inbox/${id}/discard`,
      {},
    );

    return FinancialInboxModel.fromJSON(data);
  } catch (error) {
    return handleFinancialApiError(
      error,
      { datasource: "FinancialInboxDatasource - discardItem", id },
      {
        conflict: (_details, errorBody) =>
          errorBody.code === "INBOX_ITEM_NOT_OPEN"
            ? new InboxItemNotOpen()
            : undefined,
      },
    );
  }
}

export default discardItem;
