import { Datasources } from "@data/datasource";
import { ApiTokenRepository } from "@domain/repositories/apiToken";

// Never cached: the list and the raw token come straight from the API (React Query caches the list).
function apiTokenRepositoryImpl(datasources: Datasources): ApiTokenRepository {
  const datasource = datasources.apiTokenDatasource;

  return {
    createApiToken: async (params) => datasource.createApiToken(params),
    getApiTokens: async () => datasource.getApiTokens(),
    revokeApiToken: async (id) => datasource.revokeApiToken(id),
    updateApiToken: async (params) => datasource.updateApiToken(params),
  };
}

export default apiTokenRepositoryImpl;
