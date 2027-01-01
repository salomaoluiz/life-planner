import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutinePointsGoal } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";
import { SetPointsGoalParams } from "@domain/repositories/routine";

// Spec 189: Set or replace the monthly goal of a family.
function setRoutinePointsGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetPointsGoalParams, RoutinePointsGoal> {
  return {
    execute: async (params: SetPointsGoalParams) => {
      try {
        return await repositories.routineRepository.setPointsGoal(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.setRoutinePointsGoalUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.set_routine_points_goal_use_case",
  };
}

export default setRoutinePointsGoalUseCase;
