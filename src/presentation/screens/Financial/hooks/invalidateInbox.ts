import invalidateFinanceData from "./invalidateFinanceData";

// Spec 165: discarding or restoring an item moves the inbox list, the count of the menu badge and the Home group.
// Spec 166: an open item is also a projected number, so it moves the balances, the month list, the dashboard and the
// card invoices too: every finance query (the inbox ones included) goes stale.
async function invalidateInbox() {
  await invalidateFinanceData();
}

export default invalidateInbox;
