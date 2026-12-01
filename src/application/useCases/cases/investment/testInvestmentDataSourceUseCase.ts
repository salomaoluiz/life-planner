import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentDataSourceTest } from "@domain/entities/investment/InvestmentEntities";
import Repositories from "@domain/repositories";

// Spec 132 FR 19: one fixed call to a provider (1 per user per minute); `ok: false` is an answer, not an error.
function testInvestmentDataSourceUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, InvestmentDataSourceTest> {
  return {
    execute: async (provider: string) => {
      try {
        return await repositories.investmentRepository.testDataSource(provider);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.testInvestmentDataSourceUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.test_data_source_use_case",
  };
}

export default testInvestmentDataSourceUseCase;
