import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { Trip } from "@domain/entities/travel/TripEntities";
import Repositories from "@domain/repositories";
import { GetTripParams } from "@domain/repositories/travel";

// Spec 143 FR 23: one trip with the status the API suggests for the day.
function getTripUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripParams, Trip> {
  return {
    execute: async (params: GetTripParams) => {
      try {
        return await repositories.travelRepository.getTrip(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_use_case",
  };
}

export default getTripUseCase;
