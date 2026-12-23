import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 173 FR 18: archives a task.
function archiveRoutineTaskUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineTask> {
  return {
    execute: async (id: string) => {
      try {
        return await repositories.routineRepository.updateRoutineTask({
          archived: true,
          id,
        });
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.archiveRoutineTaskUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.archive_routine_task_use_case",
  };
}

export default archiveRoutineTaskUseCase;
