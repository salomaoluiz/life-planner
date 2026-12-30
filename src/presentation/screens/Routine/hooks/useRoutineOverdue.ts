import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineOverdue } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 179 FR 7-12: everything overdue and the missed of the last 7 days, in one read (`enabled: false` = no request).
function useRoutineOverdue(params: { enabled?: boolean; ownerId?: string }) {
  return useQuery<RoutineOverdue>({
    cacheKey: routineKeys.overdue(params.ownerId),
    enabled: params.enabled,
    fetch: async () =>
      useCases.getRoutineOverdueUseCase.execute({ ownerId: params.ownerId }),
  });
}

export default useRoutineOverdue;
