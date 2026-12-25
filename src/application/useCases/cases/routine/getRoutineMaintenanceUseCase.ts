import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineMaintenance } from "@domain/entities/routine/RoutineMaintenanceEntities";
import Repositories from "@domain/repositories";
import { GetRoutineMaintenanceParams } from "@domain/repositories/routine";

// Spec 185 FR 20-23: the maintenance list (overdue, next 30 days, later).
function getRoutineMaintenanceUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetRoutineMaintenanceParams,
  RoutineMaintenance
> {
  return {
    execute: async (params: GetRoutineMaintenanceParams) => {
      try {
        return await repositories.routineRepository.getRoutineMaintenance(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineMaintenanceUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_maintenance_use_case",
  };
}

export default getRoutineMaintenanceUseCase;
