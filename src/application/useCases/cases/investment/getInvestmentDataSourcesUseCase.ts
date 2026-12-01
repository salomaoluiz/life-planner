import { IUseCaseFactoryWithoutParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentDataSources } from "@domain/entities/investment/InvestmentEntities";
import Repositories from "@domain/repositories";

// Spec 132 FR 18: where each kind of market data comes from and how much quota is left. Never cached here.
function getInvestmentDataSourcesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithoutParamResponse<InvestmentDataSources> {
  return {
    execute: async () => {
      try {
        return await repositories.investmentRepository.getDataSources();
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentDataSourcesUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_data_sources_use_case",
  };
}

export default getInvestmentDataSourcesUseCase;
