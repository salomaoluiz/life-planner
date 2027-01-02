import { router } from "expo-router";
import { useEffect, useRef } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineHome } from "@domain/entities/routine/RoutineHomeEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useMinuteClock from "@screens/Routine/hooks/useMinuteClock";

import { buildRoutinesHomeSection } from "../models/RoutinesHomeSectionUIModel";
import { getRoutinesSeen, setRoutinesSeen } from "./homeRoutinesSeenStore";
import useRoutineHomeMarks from "./useRoutineHomeMarks";

interface Params {
  enabled: boolean;
  ownerIds: string[];
  ownersKey: string;
}

// Spec 181: the Routines card of the Home. ONE request (own block, own states; the section hides on error). The clock
// ticks every minute so a task turns Overdue and moves up without a request (FR 20).
function useRoutineHomeViewModel(params: Params) {
  const { enabled, ownerIds, ownersKey } = params;
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const query = useQuery<RoutineHome>({
    cacheKey: routineKeys.home(ownersKey),
    enabled,
    fetch: async () => useCases.getHomeRoutinesUseCase.execute({ ownerIds }),
  });
  const home = query.data;
  const clock = useMinuteClock(home?.timeZone);
  const marks = useRoutineHomeMarks();
  const refetchedFor = useRef<null | string>(null);
  const refetchRef = useRef(query.refetch);
  const today = home?.today;

  refetchRef.current = query.refetch;

  // FR 21: the local date moved (midnight in the user's zone): read the new day once.
  useEffect(() => {
    if (
      today &&
      clock.today !== today &&
      refetchedFor.current !== clock.today
    ) {
      refetchedFor.current = clock.today;
      void refetchRef.current();
    }
  }, [clock.today, today]);

  const section = home
    ? buildRoutinesHomeSection({
        clock,
        home,
        languageTag,
        struck: marks.lingering,
        t,
      })
    : null;

  const hasSection = section !== null;

  useEffect(() => {
    if (home) {
      setRoutinesSeen(hasSection);
    }
  }, [home, hasSection]);

  function push(path: string) {
    router.push(path as never);
  }

  return {
    data: section ?? undefined,
    dismissToast: marks.dismissToast,
    isError: !!query.error && !home,
    isLoading: !query.error && !home,
    lastSeen: getRoutinesSeen(),
    onRetry: () => {
      void query.refetch();
    },
    // Spec 191 FR 18: "+step" of a goal row (the step that reaches the goal lingers 4 s with "Undo") and that "Undo".
    onRoutineGoalAdd: (taskId: string, dueDate: string) => {
      const row = home?.pending.find(
        (item) => item.taskId === taskId && item.dueDate === dueDate,
      );

      if (row) {
        void marks.goalAdd(row);
      }
    },
    onRoutineGoalUndo: (taskId: string, dueDate: string) => {
      const row = marks.lingering.find(
        (item) => item.taskId === taskId && item.dueDate === dueDate,
      );

      if (row) {
        void marks.goalUndo(row);
      }
    },
    onRoutineOpen: (taskId: string) =>
      push(`/routines/today?date=${home?.today ?? clock.today}&task=${taskId}`),
    onRoutineOverdue: () => push("/routines/overdue"),
    onRoutinePoints: (familyId?: string) =>
      push(
        familyId ? `/routines/points?family=${familyId}` : "/routines/points",
      ),
    onRoutineRequests: () => push("/routines/today"),
    onRoutinesSeeAll: () => push("/routines/today"),
    onRoutineToggle: (taskId: string, dueDate: string) => {
      function same(item: { dueDate: string; taskId: string }) {
        return item.taskId === taskId && item.dueDate === dueDate;
      }
      const row = home?.pending.find(same) ?? marks.lingering.find(same);

      if (row) {
        void marks.toggle(row);
      }
    },
    onRoutineWeek: () => push("/routines/week"),
    refetch: async () => query.refetch(),
    toast: marks.toast,
  };
}

export default useRoutineHomeViewModel;
