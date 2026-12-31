import { routineTemplateKeys } from "@application/queryKeys/routineTemplateKeys";
import { useCases } from "@application/useCases";
import { RoutineTemplates } from "@domain/entities/routine/RoutineTemplateEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";

// Spec 184 FR 5 and 19: the 11 presets (in the language of the app) and the templates of every owner the user reads.
// `enabled: false` = no request (the empty state of the list reads them only when it is shown).
function useRoutineTemplates(params: { enabled?: boolean } = {}) {
  const { getLocale } = useTranslationLocale();
  const { languageTag } = getLocale();

  return useQuery<RoutineTemplates>({
    cacheKey: routineTemplateKeys.list(languageTag),
    enabled: params.enabled,
    fetch: async () =>
      useCases.getRoutineTemplatesUseCase.execute({ locale: languageTag }),
  });
}

export default useRoutineTemplates;
