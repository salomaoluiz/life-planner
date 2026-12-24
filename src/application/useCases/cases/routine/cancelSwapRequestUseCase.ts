import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSwapRequest } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 177 FR 14: the requester cancels an open request.
function cancelSwapRequestUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineSwapRequest> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.cancelSwapRequest(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.cancelSwapRequestUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.cancel_swap_request_use_case",
  };
}

export default cancelSwapRequestUseCase;
