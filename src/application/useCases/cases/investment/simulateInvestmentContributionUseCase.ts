import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentContribution } from "@domain/entities/investment/InvestmentEntities";
import Repositories from "@domain/repositories";
import { SimulateInvestmentContributionParams } from "@domain/repositories/investment";

// Spec 139: read-only recommendation of where to invest an amount.
function simulateInvestmentContributionUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SimulateInvestmentContributionParams,
  InvestmentContribution
> {
  return {
    execute: async (params: SimulateInvestmentContributionParams) => {
      try {
        return await repositories.investmentRepository.simulateContribution(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.simulateInvestmentContributionUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.simulate_contribution_use_case",
  };
}

export default simulateInvestmentContributionUseCase;
