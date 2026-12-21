import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingDetailResponseEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type GetFinancingUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["get"]
>[0];

// Spec 167: One financing with its schedule and the first page of payments.
function getFinancingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetFinancingUseCaseParams,
  FinancingDetailResponseEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.get(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.getFinancingUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.get_financing_use_case",
  };
}

export default getFinancingUseCase;
