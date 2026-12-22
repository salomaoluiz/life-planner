import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type DeleteFinancingUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["delete"]
>[0];

// Spec 167: FR 5: deletes a financing.
function deleteFinancingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<DeleteFinancingUseCaseParams, void> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.delete(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.deleteFinancingUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.delete_financing_use_case",
  };
}

export default deleteFinancingUseCase;
