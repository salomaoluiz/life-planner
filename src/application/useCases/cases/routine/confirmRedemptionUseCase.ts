import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineRedemption } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";

// Spec 189: Another member confirms a request (the points are spent).
function confirmRedemptionUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineRedemption> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.confirmRedemption(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.confirmRedemptionUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.confirm_redemption_use_case",
  };
}

export default confirmRedemptionUseCase;
