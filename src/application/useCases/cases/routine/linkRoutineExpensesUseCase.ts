import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import {
  LinkRoutineExpensesInput,
  LinkRoutineExpensesResult,
} from "@domain/entities/routine/RoutineExpenseEntities";
import Repositories from "@domain/repositories";

// Spec 187 FR 4: links whole finance groups to a routine, with an optional task.
function linkRoutineExpensesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  LinkRoutineExpensesInput,
  LinkRoutineExpensesResult
> {
  return {
    execute: async (params: LinkRoutineExpensesInput) => {
      try {
        return await repositories.routineRepository.linkExpenses(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.linkRoutineExpensesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.link_routine_expenses_use_case",
  };
}

export default linkRoutineExpensesUseCase;
