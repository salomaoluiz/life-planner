import InvestmentModel from "@data/models/investment/InvestmentModel";
import {
  GetInvestmentAllocationParams,
  SetInvestmentAllocationTargetsParams,
  SetInvestmentContributionSettingsParams,
  SimulateInvestmentContributionParams,
} from "@domain/repositories/investment";
import { api } from "@infrastructure/api";

import handleInvestmentApiError from "./investmentApiError";

type Json = Record<string, unknown>;

// Spec 139 section 7: one owner at a time, stored quotes only.
async function getAllocation(params: GetInvestmentAllocationParams) {
  try {
    return InvestmentModel.toAllocation(
      await api.get<Json>(
        `/v1/investments/allocation?ownerId=${encodeURIComponent(params.ownerId)}`,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getAllocation",
    });
  }
}

async function setAllocationTargets(
  params: SetInvestmentAllocationTargetsParams,
) {
  const body = { ownerId: params.ownerId, targets: params.targets };

  try {
    return InvestmentModel.toAllocation(
      await api.put<Json>("/v1/investments/allocation/targets", body),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - setAllocationTargets" },
      body,
    );
  }
}

async function setContributionSettings(
  params: SetInvestmentContributionSettingsParams,
) {
  const body = {
    maxAssetPortfolioBp: params.maxAssetPortfolioBp,
    maxAssets: params.maxAssets,
    minBlockCents: params.minBlockCents,
    ownerId: params.ownerId,
  };

  try {
    const data = await api.put<Json>(
      "/v1/investments/allocation/settings",
      body,
    );

    return {
      maxAssetPortfolioBp:
        data.maxAssetPortfolioBp === null ||
        data.maxAssetPortfolioBp === undefined
          ? null
          : Number(data.maxAssetPortfolioBp),
      maxAssets: Number(data.maxAssets),
      minBlockCents: Number(data.minBlockCents),
    };
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - setContributionSettings" },
      body,
    );
  }
}

async function simulateContribution(
  params: SimulateInvestmentContributionParams,
) {
  const body = {
    amountCents: params.amountCents,
    maxAssets: params.maxAssets,
    minBlockCents: params.minBlockCents,
    ownerId: params.ownerId,
  };

  try {
    return InvestmentModel.toContribution(
      await api.post<Json>("/v1/investments/allocation/simulate", body),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - simulateContribution" },
      body,
    );
  }
}

export default {
  getAllocation,
  setAllocationTargets,
  setContributionSettings,
  simulateContribution,
};
