import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import {
  GetRoutineExpensesParams,
  RoutineExpensePage,
} from "@domain/entities/routine/RoutineExpenseEntities";
import Repositories from "@domain/repositories";

// Spec 187 FR 17: the linked expenses of a routine in one month (the summary comes on the first page).
function getRoutineExpensesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetRoutineExpensesParams,
  RoutineExpensePage
> {
  return {
    execute: async (params: GetRoutineExpensesParams) => {
      try {
        return await repositories.routineRepository.getExpenses(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineExpensesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_expenses_use_case",
  };
}

export default getRoutineExpensesUseCase;
