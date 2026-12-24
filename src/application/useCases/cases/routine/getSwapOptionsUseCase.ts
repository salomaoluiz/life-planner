import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSwapOccurrence } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetSwapOptionsParams } from "@domain/repositories/routine";

// Spec 177 FR 21: the occurrences of one person a swap can take.
function getSwapOptionsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetSwapOptionsParams,
  RoutineSwapOccurrence[]
> {
  return {
    execute: async (params: GetSwapOptionsParams) => {
      try {
        return await repositories.routineRepository.getSwapOptions(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getSwapOptionsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_swap_options_use_case",
  };
}

export default getSwapOptionsUseCase;
