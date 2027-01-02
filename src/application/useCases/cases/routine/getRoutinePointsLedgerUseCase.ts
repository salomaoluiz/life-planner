import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutinePointsLedgerPage } from "@domain/entities/routine/RoutinePointsEntities";
import Repositories from "@domain/repositories";
import { GetPointsLedgerParams } from "@domain/repositories/routine";

// Spec 189: The viewer ledger of one month, in pages.
function getRoutinePointsLedgerUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetPointsLedgerParams,
  RoutinePointsLedgerPage
> {
  return {
    execute: async (params: GetPointsLedgerParams) => {
      try {
        return await repositories.routineRepository.getPointsLedger(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.getRoutinePointsLedgerUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_points_ledger_use_case",
  };
}

export default getRoutinePointsLedgerUseCase;
