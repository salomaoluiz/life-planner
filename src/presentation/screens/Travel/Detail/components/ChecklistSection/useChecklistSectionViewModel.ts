import { router } from "expo-router";
import { useMemo } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  ChecklistState,
  TripChecklist,
} from "@domain/entities/travel/TripChecklistEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useCurrentUserId from "@screens/Stock/hooks/useCurrentUserId";
import useChecklistToggle from "@screens/Travel/hooks/useChecklistToggle";
import { withOverlay } from "@screens/Travel/models/checklistModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type ChecklistSectionVM = ReturnType<
  typeof useChecklistSectionViewModel
>;

export default useChecklistSectionViewModel;

// Spec 155 FR 17: the first five pending items, the counts and the late chip, from the `summary` read of the
// checklist. A ticked row stays ("Done just now · you") until the next read.
function useChecklistSectionViewModel(trip: Trip, canWrite: boolean) {
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const userId = useCurrentUserId();
  const today = localToday();
  const toggle = useChecklistToggle(true);
  const query = useQuery<TripChecklist>({
    cacheKey: travelKeys.checklist(trip.id, true),
    fetch: async () =>
      useCases.getTripChecklistUseCase.execute({
        summary: true,
        today,
        tripId: trip.id,
      }),
  });
  const checklist = query.data;
  const rows = useMemo(
    () => withOverlay(checklist?.items ?? [], toggle.overlay, userId, today),
    [checklist, toggle.overlay, userId, today],
  );
  const counts = checklist?.counts ?? {
    done: 0,
    dueSoon: 0,
    late: 0,
    noDeadline: 0,
    total: 0,
  };
  // Only a row the server still lists as it was before the tick moves the count (after the read it is counted).
  const shown = checklist?.items ?? [];
  const tickedHere = shown.filter(
    (item) =>
      toggle.overlay[item.id] === true && item.state !== ChecklistState.DONE,
  ).length;
  const untickedHere = shown.filter(
    (item) =>
      toggle.overlay[item.id] === false && item.state === ChecklistState.DONE,
  ).length;
  const done = counts.done + tickedHere - untickedHere;

  return {
    canWrite: canWrite && !!checklist?.canWrite,
    counts: { ...counts, done },
    errorKey:
      query.error && !checklist
        ? ("travel.checklist.error" as const)
        : undefined,
    isEmpty: !!checklist && counts.total === 0,
    isLoading: query.isFetching && !checklist,
    justDone: Object.keys(toggle.overlay).filter((id) => toggle.overlay[id]),
    languageTag: getLocale().languageTag,
    lookups: checklist?.lookups,
    onAdd: () => openModal("travel_checklist_item", { tripId: trip.id }),
    onApply: () => openModal("travel_checklist_apply", { tripId: trip.id }),
    onRetry: async () => query.refetch(),
    onSeeAll: () =>
      router.push({
        params: { id: trip.id },
        pathname: "/travel/trip/[id]/checklist",
      } as never),
    onToggle: toggle.toggle,
    rows,
    today,
    toggleFailed: toggle.failed,
    userId,
  };
}
