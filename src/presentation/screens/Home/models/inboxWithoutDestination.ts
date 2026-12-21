import InboxItemDTO from "@application/dto/financial/InboxItemDTO";

export interface InboxWithoutDestination {
  // Net cents (income +, expense −) of the open items that have no account or card.
  amountCents: number;
  count: number;
}

// Spec 166 FR 13: an item without account or card counts in the totals but in no balance; the Home says so.
function inboxWithoutDestination(
  items: InboxItemDTO[],
): InboxWithoutDestination {
  const loose = items.filter(
    (item) =>
      item.accountId === null &&
      item.creditCardId === null &&
      item.currency === "BRL",
  );

  return {
    amountCents: loose.reduce(
      (sum, item) =>
        sum + (item.kind === "INCOME" ? item.amount : -item.amount),
      0,
    ),
    count: loose.length,
  };
}

export default inboxWithoutDestination;
