import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { SetAssetAnalysisGroupsParams } from "@domain/repositories/investment";

// Spec 142: Replaces the matrix groups of an asset.
function setInvestmentAssetAnalysisGroupsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetAssetAnalysisGroupsParams, void> {
  return {
    execute: async (params: SetAssetAnalysisGroupsParams) => {
      try {
        return await repositories.investmentRepository.setAssetAnalysisGroups(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.setInvestmentAssetAnalysisGroupsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.set_asset_analysis_groups_use_case",
  };
}

export default setInvestmentAssetAnalysisGroupsUseCase;
