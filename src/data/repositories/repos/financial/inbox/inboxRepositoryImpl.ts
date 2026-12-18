import { Datasources } from "@data/datasource";
import { FinancialInboxRepository } from "@domain/repositories/financial";

// Inbox data is always read from the API (React Query caches it); inbox writes never move the finance lists.
function inboxRepositoryImpl(
  datasources: Datasources,
): FinancialInboxRepository {
  const datasource = datasources.financialInboxDatasource;

  return {
    discardItem: async (id) => datasource.discardItem(id),
    getCount: async (params) => datasource.getCount(params),
    getItems: async (params) => datasource.getItems(params),
    restoreItem: async (id) => datasource.restoreItem(id),
  };
}

export default inboxRepositoryImpl;
