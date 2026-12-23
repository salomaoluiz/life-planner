import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 173 FR 16: archives a routine (`archived: true` travels alone).
function archiveRoutineUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineSummary> {
  return {
    execute: async (id: string) => {
      try {
        return await repositories.routineRepository.updateRoutine({
          archived: true,
          id,
        });
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.archiveRoutineUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.archive_routine_use_case",
  };
}

export default archiveRoutineUseCase;
