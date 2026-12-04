import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixHistory } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";
import { GetMatrixHistoryParams } from "@domain/repositories/investment";

// Spec 142: One page of the answer history of an asset.
function getInvestmentAssetAnalysisHistoryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetMatrixHistoryParams, MatrixHistory> {
  return {
    execute: async (params: GetMatrixHistoryParams) => {
      try {
        return await repositories.investmentRepository.getAssetAnalysisHistory(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentAssetAnalysisHistoryUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_asset_analysis_history_use_case",
  };
}

export default getInvestmentAssetAnalysisHistoryUseCase;
