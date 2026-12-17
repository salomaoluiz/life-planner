import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import InvestmentReinvestmentSettingsEntity from "@domain/entities/investment/InvestmentReinvestmentSettingsEntity";
import Repositories from "@domain/repositories";
import { GetInvestmentReinvestmentSettingsParams } from "@domain/repositories/investment";

// Spec 165 FR 10-12: settings of one owner plus this month's received incomes and rounded-up amount.
function getInvestmentReinvestmentSettingsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetInvestmentReinvestmentSettingsParams,
  InvestmentReinvestmentSettingsEntity
> {
  return {
    execute: async (params: GetInvestmentReinvestmentSettingsParams) => {
      try {
        return await repositories.investmentRepository.getReinvestmentSettings(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentReinvestmentSettingsUseCase",
          });
        }

        throw error;
      }
    },
    uniqueName: "investment.get_reinvestment_settings_use_case",
  };
}

export default getInvestmentReinvestmentSettingsUseCase;
