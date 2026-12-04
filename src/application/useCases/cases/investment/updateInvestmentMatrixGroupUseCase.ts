import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixUpdateResult } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";
import { UpdateMatrixGroupParams } from "@domain/repositories/investment";

// Spec 142: Edits, archives or reactivates a group.
function updateInvestmentMatrixGroupUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdateMatrixGroupParams,
  MatrixUpdateResult
> {
  return {
    execute: async (params: UpdateMatrixGroupParams) => {
      try {
        return await repositories.investmentRepository.updateMatrixGroup(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.updateInvestmentMatrixGroupUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.update_matrix_group_use_case",
  };
}

export default updateInvestmentMatrixGroupUseCase;
