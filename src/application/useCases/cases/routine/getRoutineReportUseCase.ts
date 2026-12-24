import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineReport } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetRoutineReportParams } from "@domain/repositories/routine";

// Spec 183: the weekly / monthly report.
function getRoutineReportUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetRoutineReportParams, RoutineReport> {
  return {
    execute: async (params: GetRoutineReportParams) => {
      try {
        return await repositories.routineRepository.getRoutineReport(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineReportUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_report_use_case",
  };
}

export default getRoutineReportUseCase;
