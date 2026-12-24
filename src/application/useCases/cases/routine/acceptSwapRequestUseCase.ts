import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { SwapRequestResult } from "@domain/repositories/routine";

// Spec 177 FR 12: accept a request (the override(s) are written server side).
function acceptSwapRequestUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, SwapRequestResult> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.acceptSwapRequest(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.acceptSwapRequestUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.accept_swap_request_use_case",
  };
}

export default acceptSwapRequestUseCase;
