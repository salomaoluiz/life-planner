import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineRedemption } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";

// Spec 189: The requester cancels an open request.
function cancelRedemptionUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineRedemption> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.cancelRedemption(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.cancelRedemptionUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.cancel_redemption_use_case",
  };
}

export default cancelRedemptionUseCase;
