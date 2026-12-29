import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { UpdateRoutineParams } from "@domain/repositories/routine";
import { normalizeRoutineInput } from "@domain/services/routine/routineInput";

// Spec 173 FR 1-3: edits a routine (name, description, color, icon).
function updateRoutineUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateRoutineParams, RoutineSummary> {
  return {
    execute: async (params: UpdateRoutineParams) => {
      try {
        return await repositories.routineRepository.updateRoutine(
          normalizeRoutineInput(params),
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.updateRoutineUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.update_routine_use_case",
  };
}

export default updateRoutineUseCase;
