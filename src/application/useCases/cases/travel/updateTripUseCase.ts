import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { Trip } from "@domain/entities/travel/TripEntities";
import Repositories from "@domain/repositories";
import { UpdateTripParams } from "@domain/repositories/travel";

// Spec 143 FR 4-6, 9, 18: any subset of the trip; also the status change and the move to a family.
function updateTripUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateTripParams, Trip> {
  return {
    execute: async (params: UpdateTripParams) => {
      try {
        return await repositories.travelRepository.updateTrip(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updateTripUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_trip_use_case",
  };
}

export default updateTripUseCase;
