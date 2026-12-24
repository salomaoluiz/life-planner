import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineOverdue } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetRoutineOverdueParams } from "@domain/repositories/routine";

// Spec 179 FR 7-12: the overdue read (every open past occurrence the viewer can read).
function getRoutineOverdueUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetRoutineOverdueParams, RoutineOverdue> {
  return {
    execute: async (params: GetRoutineOverdueParams) => {
      try {
        return await repositories.routineRepository.getRoutineOverdue(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineOverdueUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_overdue_use_case",
  };
}

export default getRoutineOverdueUseCase;
