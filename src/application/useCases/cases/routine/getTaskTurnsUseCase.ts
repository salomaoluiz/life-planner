import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTaskTurns } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetTaskTurnsParams } from "@domain/repositories/routine";

// Spec 177: the due dates of a task with owner, override and request.
function getTaskTurnsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTaskTurnsParams, RoutineTaskTurns> {
  return {
    execute: async (params: GetTaskTurnsParams) => {
      try {
        return await repositories.routineRepository.getTaskTurns(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getTaskTurnsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_task_turns_use_case",
  };
}

export default getTaskTurnsUseCase;
