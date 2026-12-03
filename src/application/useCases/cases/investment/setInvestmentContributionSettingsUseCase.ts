import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentContributionSettings } from "@domain/entities/investment/InvestmentEntities";
import Repositories from "@domain/repositories";
import { SetInvestmentContributionSettingsParams } from "@domain/repositories/investment";

// Spec 139: remembers the simulator settings of an owner.
function setInvestmentContributionSettingsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetInvestmentContributionSettingsParams,
  InvestmentContributionSettings
> {
  return {
    execute: async (params: SetInvestmentContributionSettingsParams) => {
      try {
        return await repositories.investmentRepository.setContributionSettings(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.setInvestmentContributionSettingsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.set_contribution_settings_use_case",
  };
}

export default setInvestmentContributionSettingsUseCase;
