import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SavingsGoalResult } from "@domain/entities/travel/TripSavingsEntities";
import Repositories from "@domain/repositories";
import { SetSavingsTransferParams } from "@domain/repositories/travel";

// Spec 161 FR 15: links the monthly transfer series to the goal.
function setSavingsTransferUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetSavingsTransferParams,
  SavingsGoalResult
> {
  return {
    execute: async (params: SetSavingsTransferParams) => {
      try {
        return await repositories.travelRepository.setSavingsTransfer(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setSavingsTransferUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_savings_transfer_use_case",
  };
}

export default setSavingsTransferUseCase;
