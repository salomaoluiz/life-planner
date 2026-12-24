import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineHome } from "@domain/entities/routine/RoutineHomeEntities";
import Repositories from "@domain/repositories";
import { GetRoutineHomeParams } from "@domain/repositories/routine/routineRepository";

// Spec 181: the Routines card of the Home in one request (the server decides the set, the rows and the counts).
function getHomeRoutinesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetRoutineHomeParams, RoutineHome> {
  return {
    execute: async (params: GetRoutineHomeParams) => {
      try {
        return await repositories.routineRepository.getRoutineHome(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "home.getHomeRoutinesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "home.get_home_routines_use_case",
  };
}

export default getHomeRoutinesUseCase;
