import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineSwapOccurrence } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 177 FR 21: the occurrences of one person a swap can take (the next 14 days). Always fresh: the list changes with
// every request and mark of the family.
function useSwapOptions(familyId: string | undefined, userId: null | string) {
  return useQuery<RoutineSwapOccurrence[]>({
    cacheKey: routineKeys.swapOptions(familyId ?? "none", userId ?? "none"),
    enabled: !!familyId && !!userId,
    fetch: async () =>
      useCases.getSwapOptionsUseCase.execute({
        familyId: familyId as string,
        userId: userId as string,
      }),
    staleTime: 0,
  });
}

export default useSwapOptions;
