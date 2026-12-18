import { financeKeys } from "@application/queryKeys/financeKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// Spec 165: discarding or restoring an item moves the inbox list, the count of the menu badge and the Home group.
async function invalidateInbox() {
  await invalidateFetcherData(financeKeys.inbox.all());
}

export default invalidateInbox;
