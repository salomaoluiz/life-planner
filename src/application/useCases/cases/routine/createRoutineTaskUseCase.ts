import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { CreateRoutineTaskParams } from "@domain/repositories/routine";
import { normalizeTaskInput } from "@domain/services/routine/routineInput";

// Spec 173 FR 5-13: creates a task.
function createRoutineTaskUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateRoutineTaskParams, RoutineTask> {
  return {
    execute: async (params: CreateRoutineTaskParams) => {
      try {
        return await repositories.routineRepository.createRoutineTask(
          normalizeTaskInput(params),
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.createRoutineTaskUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.create_routine_task_use_case",
  };
}

export default createRoutineTaskUseCase;
