import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutinePointsOverview } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";

// Spec 189: The points overview of one family (the id).
function getRoutinePointsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutinePointsOverview> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.getPoints(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutinePointsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_points_use_case",
  };
}

export default getRoutinePointsUseCase;
