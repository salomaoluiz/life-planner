import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";
import { GetMatrixGroupsParams } from "@domain/repositories/investment";

// Spec 142: Lists the analysis groups of an owner.
function getInvestmentMatrixGroupsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetMatrixGroupsParams, MatrixGroup[]> {
  return {
    execute: async (params: GetMatrixGroupsParams) => {
      try {
        return await repositories.investmentRepository.getMatrixGroups(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentMatrixGroupsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_matrix_groups_use_case",
  };
}

export default getInvestmentMatrixGroupsUseCase;
