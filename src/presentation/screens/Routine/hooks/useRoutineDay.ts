import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineDay } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 174 FR 7-9: one day of occurrences (today by default, 7 back, 7 ahead).
function useRoutineDay(params: {
  date?: string;
  enabled?: boolean;
  ownerId?: string;
}) {
  return useQuery<RoutineDay>({
    cacheKey: routineKeys.day(params.date, params.ownerId),
    enabled: params.enabled,
    fetch: async () =>
      useCases.getRoutineDayUseCase.execute({
        date: params.date,
        ownerId: params.ownerId,
      }),
  });
}

export default useRoutineDay;
