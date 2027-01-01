import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 189: Remove the monthly goal of a family.
function clearRoutinePointsGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.clearPointsGoal(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.clearRoutinePointsGoalUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.clear_routine_points_goal_use_case",
  };
}

export default clearRoutinePointsGoalUseCase;
