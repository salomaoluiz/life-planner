import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 189: Archive a reward (DELETE).
function archiveRewardUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.archiveReward(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.archiveRewardUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.archive_reward_use_case",
  };
}

export default archiveRewardUseCase;
