import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineReward } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";
import { CreateRewardParams } from "@domain/repositories/routine";

// Spec 189: Create a family reward.
function createRoutineRewardUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateRewardParams, RoutineReward> {
  return {
    execute: async (params: CreateRewardParams) => {
      try {
        return await repositories.routineRepository.createReward(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.createRoutineRewardUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.create_routine_reward_use_case",
  };
}

export default createRoutineRewardUseCase;
