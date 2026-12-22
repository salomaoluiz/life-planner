import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { GoalListEntity } from "@domain/entities/financial/GoalEntity";
import Repositories from "@domain/repositories";

export type GetGoalsUseCaseParams = Parameters<
  Repositories["financialRepository"]["goal"]["list"]
>[0];

// Spec 168 FR 25: the goals of the selected owners, the trip goals and the tiles.
function getGoalsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetGoalsUseCaseParams, GoalListEntity> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.goal.list(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.getGoalsUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.get_goals_use_case",
  };
}

export default getGoalsUseCase;
