import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutineHistoryPeriod,
  RoutineTaskHistory,
} from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 182: the history of one task for one month and period (`month` undefined = the API default; `enabled: false` =
// no request, e.g. before the route param is known).
function useRoutineTaskHistory(params: {
  enabled?: boolean;
  month?: string;
  period: RoutineHistoryPeriod;
  taskId: string;
}) {
  return useQuery<RoutineTaskHistory>({
    cacheKey: routineKeys.taskHistory(
      params.taskId,
      params.month,
      params.period,
    ),
    enabled: params.enabled,
    fetch: async () =>
      useCases.getRoutineTaskHistoryUseCase.execute({
        month: params.month,
        period: params.period,
        taskId: params.taskId,
      }),
    // The month and period arrows must not blank the page while the next read loads.
    keepPreviousData: true,
  });
}

export default useRoutineTaskHistory;
