import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentReviewSettingsResult } from "@domain/entities/investment/ReviewEntities";
import Repositories from "@domain/repositories";
import { SetInvestmentReviewSettingsParams } from "@domain/repositories/investment";

// Spec 141: turns reviews on or off and sets the window of an owner.
function setInvestmentReviewSettingsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetInvestmentReviewSettingsParams,
  InvestmentReviewSettingsResult
> {
  return {
    execute: async (params: SetInvestmentReviewSettingsParams) => {
      try {
        return await repositories.investmentRepository.setReviewSettings(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.setInvestmentReviewSettingsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.set_review_settings_use_case",
  };
}

export default setInvestmentReviewSettingsUseCase;
