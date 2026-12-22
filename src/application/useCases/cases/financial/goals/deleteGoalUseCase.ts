import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type DeleteGoalUseCaseParams = Parameters<
  Repositories["financialRepository"]["goal"]["delete"]
>[0];

// Spec 168: removes a goal (recorded transfers and operations stay).
function deleteGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<DeleteGoalUseCaseParams, void> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.goal.delete(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.deleteGoalUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.delete_goal_use_case",
  };
}

export default deleteGoalUseCase;
