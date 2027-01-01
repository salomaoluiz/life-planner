import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import {
  RequestRedemptionParams,
  RequestRedemptionResult,
} from "@domain/repositories/routine";

// Spec 189: Ask for a reward: the points are reserved until it is answered.
function requestRedemptionUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  RequestRedemptionParams,
  RequestRedemptionResult
> {
  return {
    execute: async (params: RequestRedemptionParams) => {
      try {
        return await repositories.routineRepository.requestRedemption(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.requestRedemptionUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.request_redemption_use_case",
  };
}

export default requestRedemptionUseCase;
