import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineNoticesToday } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 180 FR 21: the pushes the user would receive today (one read; the settings filter it by the switches).
function useRoutinePreview() {
  return useQuery<RoutineNoticesToday>({
    cacheKey: routineKeys.noticesToday(),
    fetch: async () => useCases.getRoutineNoticesTodayUseCase.execute(),
  });
}

export default useRoutinePreview;
