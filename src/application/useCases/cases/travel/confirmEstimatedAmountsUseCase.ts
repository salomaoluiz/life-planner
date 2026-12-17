import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ConfirmedAmount } from "@domain/entities/travel/TripClosingEntities";
import Repositories from "@domain/repositories";
import { ConfirmEstimatedParams } from "@domain/repositories/travel";

// Spec 163: Confirms or accepts the estimates of one invoice.
function confirmEstimatedAmountsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ConfirmEstimatedParams, ConfirmedAmount[]> {
  return {
    execute: async (params: ConfirmEstimatedParams) => {
      try {
        return await repositories.travelRepository.confirmEstimatedAmounts(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.confirmEstimatedAmountsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.confirm_estimated_amounts_use_case",
  };
}

export default confirmEstimatedAmountsUseCase;
