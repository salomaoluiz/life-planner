import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineReward } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";
import { UpdateRewardParams } from "@domain/repositories/routine";

// Spec 189: Edit a reward (only future requests change).
function updateRoutineRewardUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateRewardParams, RoutineReward> {
  return {
    execute: async (params: UpdateRewardParams) => {
      try {
        return await repositories.routineRepository.updateReward(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.updateRoutineRewardUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.update_routine_reward_use_case",
  };
}

export default updateRoutineRewardUseCase;
