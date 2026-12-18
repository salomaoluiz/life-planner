import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import InvestmentReinvestmentSettingsEntity from "@domain/entities/investment/InvestmentReinvestmentSettingsEntity";
import Repositories from "@domain/repositories";
import { SetInvestmentReinvestmentSettingsParams } from "@domain/repositories/investment";

// Spec 165 FR 10/12: saving with enabled on recalculates the current month's item on the API.
function setInvestmentReinvestmentSettingsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetInvestmentReinvestmentSettingsParams,
  InvestmentReinvestmentSettingsEntity
> {
  return {
    execute: async (params: SetInvestmentReinvestmentSettingsParams) => {
      try {
        return await repositories.investmentRepository.setReinvestmentSettings(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.setInvestmentReinvestmentSettingsUseCase",
          });
        }

        throw error;
      }
    },
    uniqueName: "investment.set_reinvestment_settings_use_case",
  };
}

export default setInvestmentReinvestmentSettingsUseCase;
