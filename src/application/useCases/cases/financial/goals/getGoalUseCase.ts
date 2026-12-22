import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { GoalDetailResponseEntity } from "@domain/entities/financial/GoalEntity";
import Repositories from "@domain/repositories";

export type GetGoalUseCaseParams = Parameters<
  Repositories["financialRepository"]["goal"]["get"]
>[0];

// Spec 168 FR 26: one goal with the last 12 months and the plan.
function getGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetGoalUseCaseParams,
  GoalDetailResponseEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.goal.get(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.getGoalUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.get_goal_use_case",
  };
}

export default getGoalUseCase;
