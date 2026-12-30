import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineWeek } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 178 FR 1: one Monday-Sunday week of occurrences (the viewer's current week by default, 26 back, 26 ahead).
function useRoutineWeek(params: { ownerId?: string; week?: string }) {
  return useQuery<RoutineWeek>({
    cacheKey: routineKeys.week(params.week, params.ownerId),
    fetch: async () =>
      useCases.getRoutineWeekUseCase.execute({
        ownerId: params.ownerId,
        week: params.week,
      }),
  });
}

export default useRoutineWeek;
