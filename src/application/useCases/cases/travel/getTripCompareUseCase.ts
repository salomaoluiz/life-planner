import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripCompare } from "@domain/entities/travel/TripReportEntities";
import Repositories from "@domain/repositories";
import { GetTripCompareParams } from "@domain/repositories/travel";

// Spec 148: the comparison of 2 to 4 trips.
function getTripCompareUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripCompareParams, TripCompare> {
  return {
    execute: async (params: GetTripCompareParams) => {
      try {
        return await repositories.travelRepository.getTripCompare(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripCompareUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_compare_use_case",
  };
}

export default getTripCompareUseCase;
