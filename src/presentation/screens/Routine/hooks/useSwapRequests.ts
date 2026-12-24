import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineSwapRequests } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 177 FR 20: the incoming and outgoing requests of the readable families. Nothing polls it: the screen refetches on
// focus (the day read does) and after every request write (`invalidateRoutines`).
function useSwapRequests(
  params: { enabled?: boolean; familyId?: string } = {},
) {
  return useQuery<RoutineSwapRequests>({
    cacheKey: routineKeys.swapRequests(params.familyId),
    enabled: params.enabled,
    fetch: async () =>
      useCases.getSwapRequestsUseCase.execute({ familyId: params.familyId }),
  });
}

export default useSwapRequests;
