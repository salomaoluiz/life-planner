import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { UpdateRoutineTaskParams } from "@domain/repositories/routine";
import { normalizeTaskInput } from "@domain/services/routine/routineInput";

// Spec 173 FR 5-13, 18: edits a task.
function updateRoutineTaskUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateRoutineTaskParams, RoutineTask> {
  return {
    execute: async (params: UpdateRoutineTaskParams) => {
      try {
        return await repositories.routineRepository.updateRoutineTask(
          normalizeTaskInput(params),
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.updateRoutineTaskUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.update_routine_task_use_case",
  };
}

export default updateRoutineTaskUseCase;
