import { useCallback, useSyncExternalStore } from "react";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";
import { financePreferences } from "@infrastructure/storage";

// Spec 166 FR 19: the switch "Include To record" (on by default, kept per device). Every finance read follows it
// through the datasource, so changing it refreshes everything under the finance root.
function useIncludeInbox(): [boolean, (value: boolean) => void] {
  const value = useSyncExternalStore(
    financePreferences.subscribeIncludeInbox,
    financePreferences.getIncludeInbox,
  );
  const set = useCallback((next: boolean) => {
    financePreferences.setIncludeInbox(next);
    void invalidateFetcherData(financeKeys.all());
  }, []);

  return [value, set];
}

export default useIncludeInbox;
