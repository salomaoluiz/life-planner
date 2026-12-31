import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutinePersonFilter,
  RoutinePersonReport,
  RoutineReportKind,
} from "@domain/entities/routine/RoutineEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 183: the occurrences of one person of the report; the filter is part of the key (the counts of the chips come from
// the response and do not depend on it). `enabled: false` = no request before the route params are known.
function useRoutinePersonReport(params: {
  enabled?: boolean;
  filter: RoutinePersonFilter;
  ownerId?: string;
  period: RoutineReportKind;
  start?: string;
  userKey: string;
}) {
  return useQuery<RoutinePersonReport>({
    cacheKey: routineKeys.personReport(
      params.userKey,
      params.period,
      params.start,
      params.ownerId,
      params.filter,
    ),
    enabled: params.enabled,
    fetch: async () =>
      useCases.getRoutinePersonReportUseCase.execute({
        filter: params.filter,
        ownerId: params.ownerId,
        period: params.period,
        start: params.start,
        userKey: params.userKey,
      }),
    keepPreviousData: true,
  });
}

export default useRoutinePersonReport;
