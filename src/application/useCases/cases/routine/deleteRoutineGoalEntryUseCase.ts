import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { DeleteGoalEntryResult } from "@domain/repositories/routine";

// Spec 191: the goal entries of a day (the API runs the auto mark or undo in the same transaction).
function deleteRoutineGoalEntryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, DeleteGoalEntryResult> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.deleteGoalEntry(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.deleteRoutineGoalEntryUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.delete_routine_goal_entry_use_case",
  };
}

export default deleteRoutineGoalEntryUseCase;
