import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutineReport,
  RoutineReportKind,
} from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 183: the report of one period (`start` undefined = the current one, `ownerId` undefined = ALL). The period arrows
// must not blank the page while the next read loads.
function useRoutineReport(params: {
  ownerId?: string;
  period: RoutineReportKind;
  start?: string;
}) {
  return useQuery<RoutineReport>({
    cacheKey: routineKeys.report(params.period, params.start, params.ownerId),
    fetch: async () =>
      useCases.getRoutineReportUseCase.execute({
        ownerId: params.ownerId,
        period: params.period,
        start: params.start,
      }),
    keepPreviousData: true,
  });
}

export default useRoutineReport;
