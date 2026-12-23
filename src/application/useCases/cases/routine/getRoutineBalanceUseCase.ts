import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineBalance } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetRoutineBalanceParams } from "@domain/repositories/routine";

// Spec 176 FR 13: the weekly split of one family (the current week by default).
function getRoutineBalanceUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetRoutineBalanceParams, RoutineBalance> {
  return {
    execute: async (params: GetRoutineBalanceParams) => {
      try {
        return await repositories.routineRepository.getBalance(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineBalanceUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_balance_use_case",
  };
}

export default getRoutineBalanceUseCase;
