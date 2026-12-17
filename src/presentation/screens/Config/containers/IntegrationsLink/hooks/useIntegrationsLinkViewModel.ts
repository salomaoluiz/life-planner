import { apiTokenKeys } from "@application/queryKeys/apiTokenKeys";
import { useCases } from "@application/useCases";
import ApiTokenEntity from "@domain/entities/apiToken/ApiTokenEntity";
import { useQuery } from "@infrastructure/fetcher";

async function fetchApiTokens() {
  return useCases.getApiTokensUseCase.execute();
}

// Spec 165 F5: the count chip of Configurações › Integrações shares the API token list cache with the screen.
function useIntegrationsLinkViewModel() {
  const tokens = useQuery<ApiTokenEntity[]>({
    cacheKey: apiTokenKeys.list(),
    fetch: fetchApiTokens,
  });
  const count = tokens.data?.length ?? 0;

  return { count, hasTokens: count > 0 };
}

export { fetchApiTokens };
export default useIntegrationsLinkViewModel;
