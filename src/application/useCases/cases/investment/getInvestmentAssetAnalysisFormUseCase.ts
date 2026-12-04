import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixForm } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";

// Spec 142: The matrix of an asset for the review modal.
function getInvestmentAssetAnalysisFormUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, MatrixForm> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.investmentRepository.getAssetAnalysisForm(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentAssetAnalysisFormUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_asset_analysis_form_use_case",
  };
}

export default getInvestmentAssetAnalysisFormUseCase;
