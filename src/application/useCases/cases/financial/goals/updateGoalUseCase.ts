import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { GoalDetailEntity } from "@domain/entities/financial/GoalEntity";
import Repositories from "@domain/repositories";

export type UpdateGoalUseCaseParams = Parameters<
  Repositories["financialRepository"]["goal"]["update"]
>[0];

// Spec 168 FR 3: edits, archives or reactivates a goal.
function updateGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateGoalUseCaseParams, GoalDetailEntity> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.goal.update(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.updateGoalUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.update_goal_use_case",
  };
}

export default updateGoalUseCase;
