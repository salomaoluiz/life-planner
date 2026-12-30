import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSwapRequest } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 177 FR 13: refuse a request (a dismissal for an open one).
function refuseSwapRequestUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineSwapRequest> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.refuseSwapRequest(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.refuseSwapRequestUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.refuse_swap_request_use_case",
  };
}

export default refuseSwapRequestUseCase;
