import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";
import { ImportMatrixTemplateParams } from "@domain/repositories/investment";

// Spec 142: Imports the suggested template groups.
function importInvestmentMatrixTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ImportMatrixTemplateParams, MatrixGroup[]> {
  return {
    execute: async (params: ImportMatrixTemplateParams) => {
      try {
        return await repositories.investmentRepository.importMatrixTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.importInvestmentMatrixTemplateUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.import_matrix_template_use_case",
  };
}

export default importInvestmentMatrixTemplateUseCase;
