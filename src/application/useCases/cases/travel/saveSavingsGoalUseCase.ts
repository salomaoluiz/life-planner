import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SavingsGoalResult } from "@domain/entities/travel/TripSavingsEntities";
import Repositories from "@domain/repositories";
import { SaveSavingsGoalParams } from "@domain/repositories/travel";

// Spec 161: creates or replaces the goal and its sources.
function saveSavingsGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SaveSavingsGoalParams, SavingsGoalResult> {
  return {
    execute: async (params: SaveSavingsGoalParams) => {
      try {
        return await repositories.travelRepository.saveSavingsGoal(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.saveSavingsGoalUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.save_savings_goal_use_case",
  };
}

export default saveSavingsGoalUseCase;
