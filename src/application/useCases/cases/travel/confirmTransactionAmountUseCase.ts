import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { ConfirmTransactionAmountParams } from "@domain/repositories/travel";

// Spec 145 rule 17: the real BRL amount of an estimated row; the original amount and the rate stay.
function confirmTransactionAmountUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ConfirmTransactionAmountParams, void> {
  return {
    execute: async (params: ConfirmTransactionAmountParams) => {
      try {
        return await repositories.travelRepository.confirmTransactionAmount(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.confirmTransactionAmountUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.confirm_transaction_amount_use_case",
  };
}

export default confirmTransactionAmountUseCase;
