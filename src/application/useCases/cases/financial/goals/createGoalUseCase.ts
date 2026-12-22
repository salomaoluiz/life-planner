import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { GoalDetailEntity } from "@domain/entities/financial/GoalEntity";
import Repositories from "@domain/repositories";

export type CreateGoalUseCaseParams = Parameters<
  Repositories["financialRepository"]["goal"]["create"]
>[0];

// Spec 168 FR 1: creates a goal.
function createGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateGoalUseCaseParams, GoalDetailEntity> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.goal.create(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.createGoalUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.create_goal_use_case",
  };
}

export default createGoalUseCase;
