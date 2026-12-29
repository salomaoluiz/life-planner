import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 173 FR 16: reactivates an archived routine.
function reactivateRoutineUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineSummary> {
  return {
    execute: async (id: string) => {
      try {
        return await repositories.routineRepository.updateRoutine({
          archived: false,
          id,
        });
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.reactivateRoutineUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.reactivate_routine_use_case",
  };
}

export default reactivateRoutineUseCase;
