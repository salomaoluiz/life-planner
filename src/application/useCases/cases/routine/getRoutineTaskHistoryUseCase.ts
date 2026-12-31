import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTaskHistory } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetRoutineTaskHistoryParams } from "@domain/repositories/routine";

// Spec 182 FR 1-23: the history of one task (calendar month, streak, record, rate and who did it).
function getRoutineTaskHistoryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetRoutineTaskHistoryParams,
  RoutineTaskHistory
> {
  return {
    execute: async (params: GetRoutineTaskHistoryParams) => {
      try {
        return await repositories.routineRepository.getRoutineTaskHistory(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineTaskHistoryUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_task_history_use_case",
  };
}

export default getRoutineTaskHistoryUseCase;
