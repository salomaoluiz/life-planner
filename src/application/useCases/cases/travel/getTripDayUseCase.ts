import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripDay } from "@domain/entities/travel/TripDayEntities";
import Repositories from "@domain/repositories";
import { GetTripDayParams } from "@domain/repositories/travel";

// Spec 147: the day panel of a trip in progress.
function getTripDayUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripDayParams, TripDay> {
  return {
    execute: async (params: GetTripDayParams) => {
      try {
        return await repositories.travelRepository.getTripDay(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripDayUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_day_use_case",
  };
}

export default getTripDayUseCase;
