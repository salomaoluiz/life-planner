import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { ReorderMatrixGroupsParams } from "@domain/repositories/investment";

// Spec 142: Saves the order of the groups of an owner.
function reorderInvestmentMatrixGroupsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ReorderMatrixGroupsParams, void> {
  return {
    execute: async (params: ReorderMatrixGroupsParams) => {
      try {
        return await repositories.investmentRepository.reorderMatrixGroups(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.reorderInvestmentMatrixGroupsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.reorder_matrix_groups_use_case",
  };
}

export default reorderInvestmentMatrixGroupsUseCase;
