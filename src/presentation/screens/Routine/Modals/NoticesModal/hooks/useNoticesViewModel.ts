import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineDetail } from "@domain/entities/routine/RoutineEntities";
import { getCachedFetcherData, useMutation } from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineNotices from "@screens/Routine/hooks/useRoutineNotices";
import { localToday } from "@screens/Routine/models/dates";
import { toNoticeRows } from "@screens/Routine/models/noticesUIModel";

export type NoticesVM = ReturnType<typeof useNoticesViewModel>;

export const NOTIFICATION_SETTINGS_PATH = "/notification-settings";

export default useNoticesViewModel;

// Spec 180 FR 17-18: "Routine notices": the mute switch (saved on toggle, optimistic, rolled back on a failure), the
// types that are on, the settings link and the next timed reminders of the viewer.
function useNoticesViewModel() {
  const { routineId } = useLocalSearchParams<{ routineId?: string }>();
  const { t } = useTranslation();
  const { closeModal } = useModalNavigation();
  const query = useRoutineNotices(routineId);
  const notices = query.data;
  const [pending, setPending] = useState<boolean>();
  const [saveFailed, setSaveFailed] = useState(false);
  const save = useMutation({
    cacheKey: [useCases.setRoutineNoticesMuteUseCase.uniqueName],
    fetch: async (muted: boolean) =>
      useCases.setRoutineNoticesMuteUseCase.execute({
        muted,
        routineId: routineId ?? "",
      }),
  });

  useEffect(() => {
    if (save.status === "success") {
      setPending(undefined);
      void invalidateRoutines();
    }
  }, [save.status]);

  // A failed save puts the switch back to what the server holds.
  useEffect(() => {
    if (save.error) {
      setPending(undefined);
      setSaveFailed(true);
    }
  }, [save.error]);

  const muted = pending ?? notices?.muted ?? false;
  const rows = notices && !muted ? toNoticeRows(notices, localToday(), t) : [];
  // The tile of the routine comes from the detail the screen already cached (no extra read).
  const item = routineId
    ? getCachedFetcherData<RoutineDetail>(routineKeys.detail(routineId))[0]
        ?.item
    : undefined;

  return {
    empty: !!notices && !muted && rows.length === 0,
    errorKey:
      query.error && !notices ? ("routines.notices.error" as const) : undefined,
    isLoading: query.isFetching && !notices,
    muted,
    notices,
    onClose: closeModal,
    onMute: (next: boolean) => {
      setSaveFailed(false);
      setPending(next);
      save.mutate(next);
    },
    onRetry: async () => query.refetch(),
    // `closeModal()` then `router.push()` must push inside a timeout, or the push is lost with the closing route.
    onSettings: () => {
      closeModal();
      setTimeout(() => router.push(NOTIFICATION_SETTINGS_PATH as never), 0);
    },
    rows,
    saveFailed,
    tileColor: item?.color,
    tileIcon: item?.icon ?? "bell-outline",
  };
}
