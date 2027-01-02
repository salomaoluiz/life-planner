import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutinePointsOverview } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";
import { SetPointsEnabledParams } from "@domain/repositories/routine";

// Spec 189: Turn the points of a family on or off.
function setRoutinePointsEnabledUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetPointsEnabledParams,
  RoutinePointsOverview
> {
  return {
    execute: async (params: SetPointsEnabledParams) => {
      try {
        return await repositories.routineRepository.setPointsEnabled(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.setRoutinePointsEnabledUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.set_routine_points_enabled_use_case",
  };
}

export default setRoutinePointsEnabledUseCase;
