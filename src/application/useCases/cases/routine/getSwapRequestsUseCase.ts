import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSwapRequests } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetSwapRequestsParams } from "@domain/repositories/routine";

// Spec 177 FR 20: the incoming and outgoing requests.
function getSwapRequestsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetSwapRequestsParams,
  RoutineSwapRequests
> {
  return {
    execute: async (params: GetSwapRequestsParams) => {
      try {
        return await repositories.routineRepository.getSwapRequests(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getSwapRequestsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_swap_requests_use_case",
  };
}

export default getSwapRequestsUseCase;
