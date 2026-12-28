import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";

import useUpcomingInbox from "@screens/Financial/hooks/useUpcomingInbox";
import UpcomingUIModel, {
  UPCOMING_SOURCES,
  UpcomingFilter,
  UpcomingRowUIModel,
} from "@screens/Financial/Inbox/models/UpcomingUIModel";
import upcomingOriginPath from "@screens/Financial/utils/upcomingOrigin";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type UpcomingInboxVM = ReturnType<typeof useUpcomingInboxViewModel>;

export { initialFilter };
export default useUpcomingInboxViewModel;

// Opened from an origin line: filtered to that origin; from the header button: everything.
function initialFilter(params: {
  originId?: string;
  source?: string;
}): UpcomingFilter {
  if (params.originId) {
    return `origin:${params.originId}`;
  }

  return UPCOMING_SOURCES.find((source) => source === params.source) ?? "all";
}

// Spec 172 FR 11: the "Next 12 months" modal. It only reads and filters; a row opens its origin, never a record.
function useUpcomingInboxViewModel() {
  const params = useLocalSearchParams<{ originId?: string; source?: string }>();
  const { closeModal } = useModalNavigation();
  const { languageTag, query } = useUpcomingInbox();
  const [filter, setFilter] = useState<UpcomingFilter>(() =>
    initialFilter(params),
  );

  const model = useMemo(
    () =>
      query.data
        ? new UpcomingUIModel(query.data, { filter, languageTag })
        : undefined,
    [query.data, filter, languageTag],
  );
  const isError = !!query.error && !query.data;

  function onRowPress(row: UpcomingRowUIModel) {
    // Close the catch-all modal first, then open the origin on the next tick: navigating while `(modals)` is still
    // focused would match the catch-all again and render "Unmatched Route".
    closeModal();
    setTimeout(() => {
      router.push(upcomingOriginPath(row.source, row.originId) as never);
    }, 0);
  }

  return {
    filter,
    isError,
    isLoading: !isError && !model,
    languageTag,
    model,
    onClose: closeModal,
    onFilterChange: (value: string) => setFilter(value as UpcomingFilter),
    onRetry: async () => {
      await query.refetch();
    },
    onRowPress,
  };
}
