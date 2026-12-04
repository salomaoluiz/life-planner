import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";
import { CreateMatrixGroupParams } from "@domain/repositories/investment";

// Spec 142: Creates an analysis group.
function createInvestmentMatrixGroupUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateMatrixGroupParams, MatrixGroup> {
  return {
    execute: async (params: CreateMatrixGroupParams) => {
      try {
        return await repositories.investmentRepository.createMatrixGroup(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.createInvestmentMatrixGroupUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.create_matrix_group_use_case",
  };
}

export default createInvestmentMatrixGroupUseCase;
