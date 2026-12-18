import ReinvestmentSettingsModel from "@data/models/investment/ReinvestmentSettingsModel";
import {
  ApiBusinessError,
  ReinvestmentInvalidAccount,
  ReinvestmentInvalidCategory,
} from "@domain/entities/errors";
import {
  GetInvestmentReinvestmentSettingsParams,
  SetInvestmentReinvestmentSettingsParams,
} from "@domain/repositories/investment";
import { api } from "@infrastructure/api";

import handleInvestmentApiError from "./investmentApiError";

type Json = Record<string, unknown>;

// Spec 165 FR 10-12: monthly reinvestment settings of one owner plus this month's preview.
async function getReinvestmentSettings(
  params: GetInvestmentReinvestmentSettingsParams,
) {
  try {
    return ReinvestmentSettingsModel.fromJSON(
      await api.get<Json>(
        `/v1/investments/reinvestment-settings?ownerId=${encodeURIComponent(params.ownerId)}`,
      ),
    );
  } catch (error) {
    return handleReinvestmentApiError(error, {
      datasource: "InvestmentDatasource - getReinvestmentSettings",
    });
  }
}

function handleReinvestmentApiError(
  error: unknown,
  context: Record<string, unknown>,
  fields?: Record<string, unknown>,
): never {
  if (error instanceof ApiBusinessError && error.statusCode === 422) {
    const code = error.body?.code;

    if (code === "INVALID_CATEGORY") {
      throw new ReinvestmentInvalidCategory();
    }
    if (code === "INVALID_ACCOUNT") {
      throw new ReinvestmentInvalidAccount();
    }
  }

  return handleInvestmentApiError(error, context, fields);
}

async function setReinvestmentSettings(
  params: SetInvestmentReinvestmentSettingsParams,
) {
  // PUT replaces the defaults: an omitted or null category/account clears it.
  const body = {
    accountId: params.accountId ?? null,
    categoryId: params.categoryId ?? null,
    enabled: params.enabled,
  };

  try {
    return ReinvestmentSettingsModel.fromJSON(
      await api.put<Json>(
        `/v1/investments/reinvestment-settings?ownerId=${encodeURIComponent(params.ownerId)}`,
        body,
      ),
    );
  } catch (error) {
    return handleReinvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - setReinvestmentSettings" },
      body,
    );
  }
}

export default { getReinvestmentSettings, setReinvestmentSettings };
