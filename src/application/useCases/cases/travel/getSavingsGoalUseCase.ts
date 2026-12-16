import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SavingsGoalResult } from "@domain/entities/travel/TripSavingsEntities";
import Repositories from "@domain/repositories";
import { GetSavingsGoalParams } from "@domain/repositories/travel";

// Spec 161: the savings goal of a trip (`goal` is null when there is none).
function getSavingsGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetSavingsGoalParams, SavingsGoalResult> {
  return {
    execute: async (params: GetSavingsGoalParams) => {
      try {
        return await repositories.travelRepository.getSavingsGoal(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getSavingsGoalUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_savings_goal_use_case",
  };
}

export default getSavingsGoalUseCase;
