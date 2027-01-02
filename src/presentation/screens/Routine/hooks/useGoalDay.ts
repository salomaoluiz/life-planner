import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineGoalDayView } from "@domain/entities/routine/RoutineGoalEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 191 FR 8: the entries of one goal day (task + date) and the days that take entries, read fresh every time it opens.
function useGoalDay(params: {
  dueDate: string;
  enabled?: boolean;
  taskId: string;
}) {
  return useQuery<RoutineGoalDayView>({
    cacheKey: routineKeys.goalDay(params.taskId, params.dueDate),
    enabled: params.enabled ?? (params.taskId !== "" && params.dueDate !== ""),
    fetch: async () =>
      useCases.getRoutineGoalDayUseCase.execute({
        dueDate: params.dueDate,
        taskId: params.taskId,
      }),
    staleTime: 0,
  });
}

export default useGoalDay;
