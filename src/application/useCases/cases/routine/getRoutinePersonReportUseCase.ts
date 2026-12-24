import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutinePersonReport } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { GetRoutinePersonReportParams } from "@domain/repositories/routine";

// Spec 183: the occurrences of one person of the report.
function getRoutinePersonReportUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetRoutinePersonReportParams,
  RoutinePersonReport
> {
  return {
    execute: async (params: GetRoutinePersonReportParams) => {
      try {
        return await repositories.routineRepository.getRoutinePersonReport(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.getRoutinePersonReportUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_person_report_use_case",
  };
}

export default getRoutinePersonReportUseCase;
