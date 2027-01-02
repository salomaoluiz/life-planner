import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import {
  AddGoalEntryParams,
  AddGoalEntryResult,
} from "@domain/repositories/routine";

// Spec 191: the goal entries of a day (the API runs the auto mark or undo in the same transaction).
function addRoutineGoalEntryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<AddGoalEntryParams, AddGoalEntryResult> {
  return {
    execute: async (params: AddGoalEntryParams) => {
      try {
        return await repositories.routineRepository.addGoalEntry(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.addRoutineGoalEntryUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.add_routine_goal_entry_use_case",
  };
}

export default addRoutineGoalEntryUseCase;
