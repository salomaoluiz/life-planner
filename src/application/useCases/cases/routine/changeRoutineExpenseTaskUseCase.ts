import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChangeRoutineExpenseTaskInput } from "@domain/entities/routine/RoutineExpenseEntities";
import Repositories from "@domain/repositories";

// Spec 187 FR 12: changes (or clears) the task of a linked row; `scope` for a plan or a series.
function changeRoutineExpenseTaskUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ChangeRoutineExpenseTaskInput, number> {
  return {
    execute: async (params: ChangeRoutineExpenseTaskInput) => {
      try {
        return await repositories.routineRepository.changeExpenseTask(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.changeRoutineExpenseTaskUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.change_routine_expense_task_use_case",
  };
}

export default changeRoutineExpenseTaskUseCase;
