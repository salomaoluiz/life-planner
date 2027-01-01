import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineRedemption } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";
import { RefuseRedemptionParams } from "@domain/repositories/routine";

// Spec 189: Another member refuses a request (the points come back).
function refuseRedemptionUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<RefuseRedemptionParams, RoutineRedemption> {
  return {
    execute: async (params: RefuseRedemptionParams) => {
      try {
        return await repositories.routineRepository.refuseRedemption(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.refuseRedemptionUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.refuse_redemption_use_case",
  };
}

export default refuseRedemptionUseCase;
