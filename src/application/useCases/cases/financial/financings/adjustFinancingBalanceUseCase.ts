import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingDetailEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type AdjustFinancingBalanceUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["adjustBalance"]
>[0];

// Spec 167: FR 21: sets the outstanding balance to the bank statement.
function adjustFinancingBalanceUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  AdjustFinancingBalanceUseCaseParams,
  FinancingDetailEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.adjustBalance(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "financial.adjustFinancingBalanceUseCase",
          });
        }

        throw error;
      }
    },
    uniqueName: "financial.adjust_financing_balance_use_case",
  };
}

export default adjustFinancingBalanceUseCase;
