import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineDay } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetRoutineDayParams } from "@domain/repositories/routine";

// Spec 174 FR 7-9: the occurrences of a day (today by default, 7 back, 7 ahead).
function getRoutineDayUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetRoutineDayParams, RoutineDay> {
  return {
    execute: async (params: GetRoutineDayParams) => {
      try {
        return await repositories.routineRepository.getDay(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineDayUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_day_use_case",
  };
}

export default getRoutineDayUseCase;
