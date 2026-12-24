import { IUseCaseFactoryWithoutParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineNoticesToday } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 180 FR 21: the settings preview "Today you would receive".
function getRoutineNoticesTodayUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithoutParamResponse<RoutineNoticesToday> {
  return {
    execute: async () => {
      try {
        return await repositories.routineRepository.getRoutineNoticesToday();
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.getRoutineNoticesTodayUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_notices_today_use_case",
  };
}

export default getRoutineNoticesTodayUseCase;
