import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingHistoryPageEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type GetFinancingHistoryUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["getHistory"]
>[0];

// Spec 167: The next page of "Pagamentos feitos".
function getFinancingHistoryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetFinancingHistoryUseCaseParams,
  FinancingHistoryPageEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.getHistory(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.getFinancingHistoryUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.get_financing_history_use_case",
  };
}

export default getFinancingHistoryUseCase;
