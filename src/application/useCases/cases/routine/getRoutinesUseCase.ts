import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutinesPage } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetRoutinesParams } from "@domain/repositories/routine";

// Spec 173 FR 20: one page of the routines the user reads, with the counts.
function getRoutinesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetRoutinesParams, RoutinesPage> {
  return {
    execute: async (params: GetRoutinesParams) => {
      try {
        return await repositories.routineRepository.getRoutines(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutinesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routines_use_case",
  };
}

export default getRoutinesUseCase;
