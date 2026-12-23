import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 173 FR 17: deletes a routine with its tasks.
function deleteRoutineUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (id: string) => {
      try {
        return await repositories.routineRepository.deleteRoutine(id);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.deleteRoutineUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.delete_routine_use_case",
  };
}

export default deleteRoutineUseCase;
