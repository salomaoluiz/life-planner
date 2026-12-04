import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";
import { CopyMatrixGroupsParams } from "@domain/repositories/investment";

// Spec 142: Copies groups of a readable owner into a writable one.
function copyInvestmentMatrixGroupsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CopyMatrixGroupsParams, MatrixGroup[]> {
  return {
    execute: async (params: CopyMatrixGroupsParams) => {
      try {
        return await repositories.investmentRepository.copyMatrixGroups(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.copyInvestmentMatrixGroupsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.copy_matrix_groups_use_case",
  };
}

export default copyInvestmentMatrixGroupsUseCase;
