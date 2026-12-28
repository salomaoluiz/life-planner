import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineDetail } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 173 FR 23: a routine with its tasks and archived tasks.
function getRoutineUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineDetail> {
  return {
    execute: async (id: string) => {
      try {
        return await repositories.routineRepository.getRoutine(id);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_use_case",
  };
}

export default getRoutineUseCase;
