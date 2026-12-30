import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineTaskTurns } from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 177: the due dates of a task with owner, override and request. The request and change-owner modals read one date
// (`from = to`), the "Next 14 days" list the default range.
function useTaskTurns(taskId: string | undefined, from?: string, to?: string) {
  return useQuery<RoutineTaskTurns>({
    cacheKey: routineKeys.turns(taskId ?? "none", from ?? "", to ?? ""),
    enabled: !!taskId,
    fetch: async () =>
      useCases.getTaskTurnsUseCase.execute({
        from,
        taskId: taskId as string,
        to,
      }),
  });
}

export default useTaskTurns;
