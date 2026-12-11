import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  ChecklistItem,
  ChecklistState,
  TripChecklist,
} from "@domain/entities/travel/TripChecklistEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useCurrentUserId from "@screens/Stock/hooks/useCurrentUserId";
import useChecklistToggle from "@screens/Travel/hooks/useChecklistToggle";
import {
  ChecklistTab,
  departureText,
  groupItems,
  tabCount,
  withOverlay,
} from "@screens/Travel/models/checklistModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type ChecklistVM = ReturnType<typeof useChecklistViewModel>;

export default useChecklistViewModel;

// Spec 155 FR 18: ONE read of the whole checklist; the tabs, the groups and the tiles run on the client.
function useChecklistViewModel() {
  const { id, template } = useLocalSearchParams<{
    id: string;
    template?: string;
  }>();
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const userId = useCurrentUserId();
  const today = localToday();
  const [tab, setTab] = useState<ChecklistTab>("pending");
  const [menu, setMenu] = useState(false);
  const [opened, setOpened] = useState(false);
  const toggle = useChecklistToggle();

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const query = useQuery<TripChecklist>({
    cacheKey: travelKeys.checklist(id),
    fetch: async () =>
      useCases.getTripChecklistUseCase.execute({ today, tripId: id }),
  });
  const checklist = query.data;
  const trip = tripQuery.data;
  const items = useMemo(
    () => withOverlay(checklist?.items ?? [], toggle.overlay, userId, today),
    [checklist, toggle.overlay, userId, today],
  );
  const groups = useMemo(() => groupItems(items, tab), [items, tab]);
  function count(state: ChecklistState): number {
    return items.filter((item: ChecklistItem) => item.state === state).length;
  }
  const done = count(ChecklistState.DONE);

  // The Home line "Create checklist" opens this screen with the template modal (once, when the checklist is empty).
  useEffect(() => {
    if (
      !opened &&
      template === "open" &&
      checklist?.canWrite &&
      checklist.items.length === 0
    ) {
      setOpened(true);
      // The request is consumed: a remount of the screen behind the modal must not open it again.
      router.setParams({ template: undefined });
      openModal("travel_checklist_apply", { tripId: id });
    }
  }, [opened, template, checklist, id, openModal]);

  function openApply() {
    openModal("travel_checklist_apply", { tripId: id });
  }

  return {
    canWrite: !!checklist?.canWrite && !trip?.readOnly,
    departure: trip ? departureText(trip, today, languageTag) : undefined,
    errorKey:
      query.error && !checklist
        ? ("travel.checklist.error" as const)
        : undefined,
    failed: toggle.failed,
    groups,
    id,
    isEmpty: !!checklist && items.length === 0,
    isLoading: query.isFetching && !checklist,
    languageTag,
    lookups: checklist?.lookups,
    menu,
    onAdd: () => openModal("travel_checklist_item", { tripId: id }),
    onApply: openApply,
    onBack: () =>
      router.replace({
        params: { id },
        pathname: "/travel/trip/[id]",
      } as never),
    onDismissFailure: toggle.onDismissFailure,
    onEdit: (item: ChecklistItem) =>
      openModal("travel_checklist_item", { itemId: item.id, tripId: id }),
    onMenu: setMenu,
    onRetry: async () => query.refetch(),
    onSaveAsTemplate: () =>
      openModal("travel_checklist_save_template", { tripId: id }),
    onTab: (value: string) => setTab(value as ChecklistTab),
    onToggle: toggle.toggle,
    tab,
    tabs: [
      { count: tabCount(items, "pending"), value: "pending" },
      { count: tabCount(items, "all"), value: "all" },
      { count: tabCount(items, "done"), value: "done" },
    ] as const,
    tiles: {
      done,
      dueSoon: count(ChecklistState.DUE_SOON),
      late: count(ChecklistState.LATE),
      noDeadline: count(ChecklistState.NO_DEADLINE),
      total: items.length,
    },
    today,
    trip,
    userId,
  };
}
