import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type UnlinkFinancingTransactionUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["unlinkTransaction"]
>[0];

// Spec 167 FR 26: clears the link of a payment row to its financing.
function unlinkFinancingTransactionUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UnlinkFinancingTransactionUseCaseParams,
  void
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.unlinkTransaction(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "financial.unlinkFinancingTransactionUseCase",
          });
        }

        throw error;
      }
    },
    uniqueName: "financial.unlink_financing_transaction_use_case",
  };
}

export default unlinkFinancingTransactionUseCase;
