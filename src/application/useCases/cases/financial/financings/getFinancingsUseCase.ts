import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingListEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type GetFinancingsUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["list"]
>[0];

// Spec 167: The financings of the selected owners with the list tiles.
function getFinancingsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetFinancingsUseCaseParams,
  FinancingListEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.list(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.getFinancingsUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.get_financings_use_case",
  };
}

export default getFinancingsUseCase;
