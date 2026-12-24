import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineWeek } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetRoutineWeekParams } from "@domain/repositories/routine";

// Spec 178 FR 1: the week grid read (the current week by default).
function getRoutineWeekUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetRoutineWeekParams, RoutineWeek> {
  return {
    execute: async (params: GetRoutineWeekParams) => {
      try {
        return await repositories.routineRepository.getRoutineWeek(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineWeekUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_week_use_case",
  };
}

export default getRoutineWeekUseCase;
