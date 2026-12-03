import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentAllocation } from "@domain/entities/investment/InvestmentEntities";
import Repositories from "@domain/repositories";
import { SetInvestmentAllocationTargetsParams } from "@domain/repositories/investment";

// Spec 139: saves the targets of an owner together (PUT /allocation/targets).
function setInvestmentAllocationTargetsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetInvestmentAllocationTargetsParams,
  InvestmentAllocation
> {
  return {
    execute: async (params: SetInvestmentAllocationTargetsParams) => {
      try {
        return await repositories.investmentRepository.setAllocationTargets(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.setInvestmentAllocationTargetsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.set_allocation_targets_use_case",
  };
}

export default setInvestmentAllocationTargetsUseCase;
