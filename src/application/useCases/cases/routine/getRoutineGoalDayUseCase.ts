import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineGoalDayView } from "@domain/entities/routine/RoutineGoalEntities";
import Repositories from "@domain/repositories";
import { GoalDayParams } from "@domain/repositories/routine";

// Spec 191: the goal entries of a day (the API runs the auto mark or undo in the same transaction).
function getRoutineGoalDayUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GoalDayParams, RoutineGoalDayView> {
  return {
    execute: async (params: GoalDayParams) => {
      try {
        return await repositories.routineRepository.getGoalDay(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineGoalDayUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_goal_day_use_case",
  };
}

export default getRoutineGoalDayUseCase;
