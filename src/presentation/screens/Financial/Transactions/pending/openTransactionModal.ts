import { router } from "expo-router";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { inboxSourceOf } from "@screens/Financial/utils/inboxSource";
import { buildModalPath } from "@screens/Navigation/models/modalPath";

export {
  INBOX_SOURCE_AUTOMATION,
  INBOX_SOURCE_REINVESTMENT,
} from "@screens/Financial/utils/inboxSource";

const TRANSACTIONS_PATH = "/financial/transaction";

// Record (spec 165 FR 5-6): the prefilled transaction modal params of an inbox item.
function inboxRecordParams(item: InboxItemDTO): Record<string, string> {
  const params: Record<string, string> = {
    amount: String(item.amount),
    date: item.date,
    description: item.description,
    inboxItemId: item.id,
    inboxSource: inboxSourceOf(item),
    ownerId: item.ownerId,
    type: item.kind,
  };

  if (item.financingId) {
    params.financingId = item.financingId;
  }
  if (item.categoryId) {
    params.categoryId = item.categoryId;
  }
  if (item.creditCardId) {
    params.creditCardId = item.creditCardId;
  } else if (item.accountId) {
    params.accountId = item.accountId;
  }

  return params;
}

// Spec 097: "Try again" of a failed payment reopens the confirmation modal with what the user had chosen.
function openConfirmPaymentModal() {
  router.push({
    pathname: buildModalPath(TRANSACTIONS_PATH, "confirm_payment"),
  } as never);
}

function openInboxRecordModal(item: InboxItemDTO, base = TRANSACTIONS_PATH) {
  router.push({
    params: inboxRecordParams(item),
    pathname: buildModalPath(base, "add_new_transaction"),
  } as never);
}

// "Try again" can fire on any screen (spec 061 FR 11): it opens the transaction modal over the transactions route.
function openTransactionModal(params?: Record<string, string>) {
  router.push({
    params,
    pathname: buildModalPath(TRANSACTIONS_PATH, "add_new_transaction"),
  } as never);
}

export { inboxRecordParams, openConfirmPaymentModal, openInboxRecordModal };
export default openTransactionModal;
