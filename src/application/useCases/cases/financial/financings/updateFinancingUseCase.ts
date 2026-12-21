import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingDetailEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type UpdateFinancingUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["update"]
>[0];

// Spec 167: FR 4: edits (or archives) a financing.
function updateFinancingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdateFinancingUseCaseParams,
  FinancingDetailEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.update(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.updateFinancingUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.update_financing_use_case",
  };
}

export default updateFinancingUseCase;
