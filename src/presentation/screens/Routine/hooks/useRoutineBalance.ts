import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineBalance } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 176 FR 13: the weekly split of one family. Disabled without a family; the task form reads the same key to show
// "your load this week".
function useRoutineBalance(familyId: string | undefined, week: string) {
  return useQuery<RoutineBalance>({
    cacheKey: routineKeys.balance(familyId ?? "none", week),
    enabled: !!familyId,
    fetch: async () =>
      useCases.getRoutineBalanceUseCase.execute({
        familyId: familyId as string,
        week,
      }),
  });
}

export default useRoutineBalance;
