import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 173 FR 18: deletes a task.
function deleteRoutineTaskUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (id: string) => {
      try {
        return await repositories.routineRepository.deleteRoutineTask(id);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.deleteRoutineTaskUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.delete_routine_task_use_case",
  };
}

export default deleteRoutineTaskUseCase;
