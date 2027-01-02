import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutinePointsOverview } from "@domain/entities/routine/RoutinePointsEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 189 FR 20: the points of one family (balances in the API order, goal, rewards, open requests). Disabled without
// a family; every write invalidates the routines root, so the key refreshes with them.
function useRoutinePoints(familyId: string | undefined) {
  return useQuery<RoutinePointsOverview>({
    cacheKey: routineKeys.points(familyId ?? "none"),
    enabled: !!familyId,
    fetch: async () =>
      useCases.getRoutinePointsUseCase.execute(familyId as string),
  });
}

export default useRoutinePoints;
