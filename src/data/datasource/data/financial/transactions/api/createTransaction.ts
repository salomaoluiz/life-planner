import {
  isoToCalendarDate,
  todayCalendarDate,
} from "@data/models/financial/calendarDate";
import { decimalStringToCents } from "@data/models/financial/money";
import TransactionModel, {
  TransactionWithLookups,
} from "@data/models/financial/TransactionModel";
import { TransactionDatasource } from "@data/repositories/repos/financial/transactions/transactionDatasource";
import { InboxItemNotOpen } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financialApiError";
import unprocessableError from "../unprocessableError";

export type Params = Parameters<TransactionDatasource["createTransaction"]>[0];
export type Response = ReturnType<TransactionDatasource["createTransaction"]>;

async function createTransaction(params: Params): Response {
  // Conversions throw FieldInvalid BEFORE any network call. The category name is not
  // stored by the API any more (it is joined from the category), so it is not sent.
  const body = {
    accountId: params.accountId,
    categoryId: params.categoryId,
    creditCardId: params.creditCardId,
    date: isoToCalendarDate(params.date),
    description: params.description,
    inboxItemId: params.inboxItemId,
    invoiceMonth: params.invoiceMonth,
    local: params.local,
    notes: params.notes,
    owner: params.owner,
    ownerId: params.ownerId,
    paid: params.paid,
    projected: params.projected,
    tags: params.tags,
    tripBookingId: params.tripBookingId,
    tripId: params.tripId,
    type: params.type,
    value: decimalStringToCents(params.value),
  };

  try {
    const { item, lookups } = await api.post<TransactionWithLookups>(
      `/v1/finance/transactions?today=${todayCalendarDate()}`,
      body,
    );

    return TransactionModel.fromLeanJSON(item, lookups);
  } catch (error) {
    return handleFinancialApiError(
      error,
      {
        datasource: "TransactionDatasource - createTransaction",
        ownerId: params.ownerId,
      },
      {
        conflict: (_details, errorBody) =>
          errorBody.code === "INBOX_ITEM_NOT_OPEN"
            ? new InboxItemNotOpen()
            : undefined,
        fields: body,
        unprocessable: unprocessableError,
      },
    );
  }
}

export default createTransaction;
