import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentAllocation } from "@domain/entities/investment/InvestmentEntities";
import Repositories from "@domain/repositories";
import { GetInvestmentAllocationParams } from "@domain/repositories/investment";

// Spec 139: one call to GET /v1/investments/allocation (money data: never cached here).
function getInvestmentAllocationUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetInvestmentAllocationParams,
  InvestmentAllocation
> {
  return {
    execute: async (params: GetInvestmentAllocationParams) => {
      try {
        return await repositories.investmentRepository.getAllocation(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentAllocationUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_allocation_use_case",
  };
}

export default getInvestmentAllocationUseCase;
