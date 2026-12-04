import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { MatrixTemplateGroup } from "@domain/entities/investment/MatrixEntities";
import Repositories from "@domain/repositories";

// Spec 142: Reads the suggested template in one locale.
function getInvestmentMatrixTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<"en-US" | "pt-BR", MatrixTemplateGroup[]> {
  return {
    execute: async (params: "en-US" | "pt-BR") => {
      try {
        return await repositories.investmentRepository.getMatrixTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentMatrixTemplateUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_matrix_template_use_case",
  };
}

export default getInvestmentMatrixTemplateUseCase;
