import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import {
  GetRoutineExpenseCandidatesParams,
  RoutineExpenseCandidatesPage,
} from "@domain/entities/routine/RoutineExpenseEntities";
import Repositories from "@domain/repositories";

// Spec 187 FR 5: the finance groups that can be linked to a routine, with suggestions on the first page.
function getRoutineExpenseCandidatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetRoutineExpenseCandidatesParams,
  RoutineExpenseCandidatesPage
> {
  return {
    execute: async (params: GetRoutineExpenseCandidatesParams) => {
      try {
        return await repositories.routineRepository.getExpenseCandidates(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.getRoutineExpenseCandidatesUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_expense_candidates_use_case",
  };
}

export default getRoutineExpenseCandidatesUseCase;
