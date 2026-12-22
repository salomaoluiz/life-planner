import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingDetailEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type CreateFinancingUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["create"]
>[0];

// Spec 167: FR 1: creates a financing.
function createFinancingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateFinancingUseCaseParams,
  FinancingDetailEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.create(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.createFinancingUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.create_financing_use_case",
  };
}

export default createFinancingUseCase;
