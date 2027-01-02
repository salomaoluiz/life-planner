import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import {
  DeleteGoalEntryResult,
  GoalDayParams,
} from "@domain/repositories/routine";

// Spec 191: the goal entries of a day (the API runs the auto mark or undo in the same transaction).
function deleteLastRoutineGoalEntryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GoalDayParams,
  DeleteGoalEntryResult & { removedEntryId: string }
> {
  return {
    execute: async (params: GoalDayParams) => {
      try {
        return await repositories.routineRepository.deleteLastGoalEntry(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.deleteLastRoutineGoalEntryUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.delete_last_routine_goal_entry_use_case",
  };
}

export default deleteLastRoutineGoalEntryUseCase;
