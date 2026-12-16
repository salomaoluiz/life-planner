import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 161 FR 24: deletes the goal and its sources only.
function deleteSavingsGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteSavingsGoal(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteSavingsGoalUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_savings_goal_use_case",
  };
}

export default deleteSavingsGoalUseCase;
