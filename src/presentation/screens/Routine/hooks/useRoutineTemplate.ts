import { routineTemplateKeys } from "@application/queryKeys/routineTemplateKeys";
import { useCases } from "@application/useCases";
import { RoutineTemplateDetail } from "@domain/entities/routine/RoutineTemplateEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 184 FR 10: the tasks of a saved template, read when the user picks it.
function useRoutineTemplate(id?: string) {
  return useQuery<RoutineTemplateDetail>({
    cacheKey: routineTemplateKeys.detail(id ?? "none"),
    enabled: !!id,
    fetch: async () => useCases.getRoutineTemplateUseCase.execute(id as string),
  });
}

export default useRoutineTemplate;
