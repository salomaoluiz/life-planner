import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineDetail } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 173 FR 23: one routine with its tasks and archived tasks (the detail screen and the forms).
function useRoutineQuery(id?: string) {
  return useQuery<RoutineDetail>({
    cacheKey: routineKeys.detail(id ?? "none"),
    enabled: !!id,
    fetch: async () => useCases.getRoutineUseCase.execute(id as string),
  });
}

export default useRoutineQuery;
