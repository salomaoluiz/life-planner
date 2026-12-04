import MatrixModel from "@data/models/investment/MatrixModel";
import {
  CopyMatrixGroupsParams,
  CreateMatrixGroupParams,
  GetMatrixGroupsParams,
  GetMatrixHistoryParams,
  ImportMatrixTemplateParams,
  MatrixRepository,
  ReorderMatrixGroupsParams,
  SetAssetAnalysisGroupsParams,
  UpdateMatrixGroupParams,
} from "@domain/repositories/investment";
import { api } from "@infrastructure/api";

import handleInvestmentApiError from "./investmentApiError";

type Json = Record<string, unknown>;

// Spec 142 section 7: groups of the owner, the matrix of one asset and its history.
async function copyMatrixGroups(params: CopyMatrixGroupsParams) {
  try {
    return MatrixModel.toGroups(
      await api.post<Json>("/v1/investments/analysis-groups/copy", {
        ...params,
      }),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - copyMatrixGroups" },
      { ...params },
    );
  }
}

async function createMatrixGroup(params: CreateMatrixGroupParams) {
  try {
    return MatrixModel.toGroup(
      await api.post<Json>("/v1/investments/analysis-groups", { ...params }),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - createMatrixGroup" },
      { ...params },
    );
  }
}

async function getAssetAnalysis(assetId: string) {
  try {
    return MatrixModel.toAnalysis(
      await api.get<Json>(`/v1/investments/assets/${assetId}/analysis`),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getAssetAnalysis",
    });
  }
}

async function getAssetAnalysisForm(assetId: string) {
  try {
    return MatrixModel.toForm(
      await api.get<Json>(`/v1/investments/assets/${assetId}/analysis/form`),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getAssetAnalysisForm",
    });
  }
}

async function getAssetAnalysisHistory(params: GetMatrixHistoryParams) {
  try {
    return MatrixModel.toHistory(
      await api.get<Json>(
        `/v1/investments/assets/${params.assetId}/analysis/history${query({
          changedOnly: params.changedOnly ? "true" : undefined,
          cursor: params.cursor,
          groupId: params.groupId,
        })}`,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getAssetAnalysisHistory",
    });
  }
}

async function getMatrixGroups(params: GetMatrixGroupsParams) {
  try {
    return MatrixModel.toGroups(
      await api.get<Json>(
        `/v1/investments/analysis-groups${query({
          includeArchived: params.includeArchived ? "true" : undefined,
          ownerId: params.ownerId,
        })}`,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getMatrixGroups",
    });
  }
}

async function getMatrixTemplate(locale: "en-US" | "pt-BR") {
  try {
    return MatrixModel.toTemplate(
      await api.get<Json>(
        `/v1/investments/analysis-groups/template${query({ locale })}`,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getMatrixTemplate",
    });
  }
}

async function importMatrixTemplate(params: ImportMatrixTemplateParams) {
  try {
    return MatrixModel.toGroups(
      await api.post<Json>("/v1/investments/analysis-groups/template", {
        ...params,
      }),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - importMatrixTemplate" },
      { ...params },
    );
  }
}

function query(values: Record<string, string | undefined>): string {
  const pairs = Object.entries(values)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`);

  return pairs.length > 0 ? `?${pairs.join("&")}` : "";
}

async function reorderMatrixGroups(params: ReorderMatrixGroupsParams) {
  try {
    await api.put<unknown>("/v1/investments/analysis-groups/order", {
      ...params,
    });
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - reorderMatrixGroups" },
      { ...params },
    );
  }
}

async function setAssetAnalysisGroups(params: SetAssetAnalysisGroupsParams) {
  const body = { groupIds: params.groupIds };

  try {
    await api.put<unknown>(
      `/v1/investments/assets/${params.assetId}/analysis-groups`,
      body,
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - setAssetAnalysisGroups" },
      body,
    );
  }
}

async function updateMatrixGroup(params: UpdateMatrixGroupParams) {
  const { id, ...body } = params;

  try {
    return MatrixModel.toUpdated(
      await api.patch<Json>(`/v1/investments/analysis-groups/${id}`, body),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - updateMatrixGroup" },
      body,
    );
  }
}

const matrixApi: MatrixRepository = {
  copyMatrixGroups,
  createMatrixGroup,
  getAssetAnalysis,
  getAssetAnalysisForm,
  getAssetAnalysisHistory,
  getMatrixGroups,
  getMatrixTemplate,
  importMatrixTemplate,
  reorderMatrixGroups,
  setAssetAnalysisGroups,
  updateMatrixGroup,
};

export default matrixApi;
