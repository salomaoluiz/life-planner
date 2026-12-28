import { Datasources } from "@data/datasource";
import { FinancialInboxRepository } from "@domain/repositories/financial";
import cache, { CacheStringKeys } from "@infrastructure/cache";

// Inbox data is always read from the API (React Query caches it). Spec 166: an open item moves the projected account
// balances, so discarding or restoring one drops the stored account list.
function inboxRepositoryImpl(
  datasources: Datasources,
): FinancialInboxRepository {
  const datasource = datasources.financialInboxDatasource;

  return {
    discardItem: async (id) => {
      cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA);

      return datasource.discardItem(id);
    },
    getCount: async (params) => datasource.getCount(params),
    getItems: async (params) => datasource.getItems(params),
    getUpcoming: async (params) => datasource.getUpcoming(params),
    restoreItem: async (id) => {
      cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA);

      return datasource.restoreItem(id);
    },
  };
}

export default inboxRepositoryImpl;
