import InvestmentModel from "@data/models/investment/InvestmentModel";
import { api } from "@infrastructure/api";

import handleInvestmentApiError from "./investmentApiError";

type Json = Record<string, unknown>;

// Spec 132 section 7: the providers with their quota and the chain of each kind of data.
async function getDataSources() {
  try {
    return InvestmentModel.toDataSources(
      await api.get<Json>("/v1/investments/data-sources"),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getDataSources",
    });
  }
}

// One fixed call; the API answers 429 REFRESH_TOO_SOON (mapped to `QuoteRefreshTooSoon`) and 409 PROVIDER_DISABLED.
async function testDataSource(provider: string) {
  try {
    return InvestmentModel.toDataSourceTest(
      await api.post<Json>(
        `/v1/investments/data-sources/${encodeURIComponent(provider)}/test`,
        {},
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - testDataSource",
    });
  }
}

export default {
  getDataSources,
  testDataSource,
};
