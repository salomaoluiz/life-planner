import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineCommentThread } from "@domain/entities/routine/RoutineCommentEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 190 FR 5: the whole conversation of an occurrence (task + date), read fresh every time it opens (`staleTime` 0).
function useOccurrenceComments(params: {
  dueDate: string;
  enabled?: boolean;
  taskId: string;
}) {
  return useQuery<RoutineCommentThread>({
    cacheKey: routineKeys.comments(params.taskId, params.dueDate),
    enabled: params.enabled ?? (params.taskId !== "" && params.dueDate !== ""),
    fetch: async () =>
      useCases.getOccurrenceCommentsUseCase.execute({
        dueDate: params.dueDate,
        taskId: params.taskId,
      }),
    staleTime: 0,
  });
}

export default useOccurrenceComments;
