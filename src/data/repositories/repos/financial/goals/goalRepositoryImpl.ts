import { Datasources } from "@data/datasource";
import { FinancialGoalRepository } from "@domain/repositories/financial";
import cache, { CacheStringKeys } from "@infrastructure/cache";

// Goals are always read from the API (React Query caches them). Spec 168: a goal write moves the open "To record"
// item and the projected balances, so every write drops the stored account list.
function goalRepositoryImpl(datasources: Datasources): FinancialGoalRepository {
  const datasource = datasources.financialGoalDatasource;

  function dropAccounts() {
    cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA);
  }

  return {
    create: async (params) => {
      dropAccounts();

      return datasource.create(params);
    },
    delete: async (params) => {
      dropAccounts();

      return datasource.delete(params);
    },
    get: async (params) => datasource.get(params),
    list: async (params) => datasource.list(params),
    preview: async (params) => datasource.preview(params),
    update: async (params) => {
      dropAccounts();

      return datasource.update(params);
    },
  };
}

export default goalRepositoryImpl;
