import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineNotices } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 180 FR 18: the data of the "Routine notices" modal (mute state, types on, upcoming reminders).
function useRoutineNotices(routineId?: string) {
  return useQuery<RoutineNotices>({
    cacheKey: routineKeys.notices(routineId ?? "none"),
    enabled: !!routineId,
    fetch: async () =>
      useCases.getRoutineNoticesUseCase.execute(routineId as string),
  });
}

export default useRoutineNotices;
