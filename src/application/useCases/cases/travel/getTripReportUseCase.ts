import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripReport } from "@domain/entities/travel/TripReportEntities";
import Repositories from "@domain/repositories";
import { GetTripReportParams } from "@domain/repositories/travel";

// Spec 148: the report of a trip.
function getTripReportUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripReportParams, TripReport> {
  return {
    execute: async (params: GetTripReportParams) => {
      try {
        return await repositories.travelRepository.getTripReport(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripReportUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_report_use_case",
  };
}

export default getTripReportUseCase;
