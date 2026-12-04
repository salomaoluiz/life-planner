import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixAnalysis } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";

// Spec 142: The Analysis block of the asset detail.
function getInvestmentAssetAnalysisUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, MatrixAnalysis> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.investmentRepository.getAssetAnalysis(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentAssetAnalysisUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_asset_analysis_use_case",
  };
}

export default getInvestmentAssetAnalysisUseCase;
