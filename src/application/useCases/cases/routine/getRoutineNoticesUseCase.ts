import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineNotices } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 180 FR 18: the data of the "Routine notices" modal (mute state, enabled types, upcoming reminders).
function getRoutineNoticesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineNotices> {
  return {
    execute: async (routineId: string) => {
      try {
        return await repositories.routineRepository.getRoutineNotices(
          routineId,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineNoticesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_notices_use_case",
  };
}

export default getRoutineNoticesUseCase;
