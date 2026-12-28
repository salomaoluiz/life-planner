import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { UnlinkRoutineExpenseInput } from "@domain/entities/routine/RoutineExpenseEntities";
import Repositories from "@domain/repositories";

// Spec 187 FR 11: unlinks a row from the routine; the transaction stays in Finances.
function unlinkRoutineExpenseUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UnlinkRoutineExpenseInput, void> {
  return {
    execute: async (params: UnlinkRoutineExpenseInput) => {
      try {
        return await repositories.routineRepository.unlinkExpense(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.unlinkRoutineExpenseUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.unlink_routine_expense_use_case",
  };
}

export default unlinkRoutineExpenseUseCase;
