import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { CreateRoutineParams } from "@domain/repositories/routine";
import { normalizeRoutineInput } from "@domain/services/routine/routineInput";

// Spec 173 FR 1-4: creates a personal or family routine.
function createRoutineUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateRoutineParams, RoutineSummary> {
  return {
    execute: async (params: CreateRoutineParams) => {
      try {
        return await repositories.routineRepository.createRoutine(
          normalizeRoutineInput(params),
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.createRoutineUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.create_routine_use_case",
  };
}

export default createRoutineUseCase;
