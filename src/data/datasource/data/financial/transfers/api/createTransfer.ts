import {
  isoToCalendarDate,
  todayCalendarDate,
} from "@data/models/financial/calendarDate";
import { decimalStringToCents } from "@data/models/financial/money";
import TransferModel, {
  TransferWithRows,
} from "@data/models/financial/TransferModel";
import { TransferDatasource } from "@data/repositories/repos/financial/transfers/transferDatasource";
import { InboxItemNotOpen } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financialApiError";
import unprocessableError from "../../transactions/unprocessableError";

const INBOX_ITEM_NOT_OPEN = "INBOX_ITEM_NOT_OPEN";

export type Params = Parameters<TransferDatasource["createTransfer"]>[0];
export type Response = ReturnType<TransferDatasource["createTransfer"]>;

async function createTransfer(params: Params): Response {
  // Conversions throw FieldInvalid BEFORE any network call.
  const body = {
    amountIn:
      params.amountIn === undefined
        ? undefined
        : decimalStringToCents(params.amountIn),
    amountOut: decimalStringToCents(params.amountOut),
    dateIn:
      params.dateIn === undefined
        ? undefined
        : isoToCalendarDate(params.dateIn),
    dateOut: isoToCalendarDate(params.dateOut),
    description: params.description,
    fee:
      params.fee === undefined ? undefined : decimalStringToCents(params.fee),
    fromAccountId: params.fromAccountId,
    inboxItemId: params.inboxItemId,
    notes: params.notes ?? undefined,
    paid: params.paid,
    recurrence: params.recurrence && {
      endDate:
        params.recurrence.endDate === undefined
          ? undefined
          : isoToCalendarDate(params.recurrence.endDate),
      frequency: params.recurrence.frequency,
    },
    toAccountId: params.toAccountId,
    tripId: params.tripId,
  };

  try {
    const response = await api.post<TransferWithRows>(
      `/v1/finance/transfers?today=${todayCalendarDate()}`,
      body,
    );

    return TransferModel.fromResponse(response);
  } catch (error) {
    return handleFinancialApiError(
      error,
      { datasource: "TransferDatasource - createTransfer" },
      {
        // Spec 168: a closed GOAL item answers like the 165 inbox item of a transaction.
        conflict: (_details, errorBody) =>
          errorBody.code === INBOX_ITEM_NOT_OPEN
            ? new InboxItemNotOpen()
            : undefined,
        fields: body,
        unprocessable: (message) =>
          message.includes(INBOX_ITEM_NOT_OPEN)
            ? new InboxItemNotOpen()
            : unprocessableError(message),
      },
    );
  }
}

export default createTransfer;
