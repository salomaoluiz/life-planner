import { Datasources } from "@data/datasource";
import { FinancialFinancingRepository } from "@domain/repositories/financial";
import cache, { CacheStringKeys } from "@infrastructure/cache";

// Financings are always read from the API (React Query caches them). Spec 167: a financing write moves the open
// "To record" item, the projected balances and the payment rows, so every write drops the stored account list.
function financingRepositoryImpl(
  datasources: Datasources,
): FinancialFinancingRepository {
  const datasource = datasources.financialFinancingDatasource;

  function dropAccounts() {
    cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA);
  }

  return {
    adjustBalance: async (params) => {
      dropAccounts();

      return datasource.adjustBalance(params);
    },
    amortize: async (params) => {
      dropAccounts();

      return datasource.amortize(params);
    },
    changeTerm: async (params) => {
      dropAccounts();

      return datasource.changeTerm(params);
    },
    create: async (params) => {
      dropAccounts();

      return datasource.create(params);
    },
    delete: async (params) => {
      dropAccounts();

      return datasource.delete(params);
    },
    deleteEvent: async (params) => {
      dropAccounts();

      return datasource.deleteEvent(params);
    },
    get: async (params) => datasource.get(params),
    getHistory: async (params) => datasource.getHistory(params),
    list: async (params) => datasource.list(params),
    preview: async (params) => datasource.preview(params),
    simulate: async (params) => datasource.simulate(params),
    unlinkTransaction: async (params) => {
      dropAccounts();

      return datasource.unlinkTransaction(params);
    },
    update: async (params) => {
      dropAccounts();

      return datasource.update(params);
    },
  };
}

export default financingRepositoryImpl;
