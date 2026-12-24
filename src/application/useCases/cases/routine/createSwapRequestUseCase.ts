import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSwapRequest } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { CreateSwapRequestParams } from "@domain/repositories/routine";

// Spec 177 FR 7: ask one person (or the family) to take an occurrence, or propose a swap.
function createSwapRequestUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateSwapRequestParams,
  RoutineSwapRequest
> {
  return {
    execute: async (params: CreateSwapRequestParams) => {
      try {
        return await repositories.routineRepository.createSwapRequest(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.createSwapRequestUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.create_swap_request_use_case",
  };
}

export default createSwapRequestUseCase;
