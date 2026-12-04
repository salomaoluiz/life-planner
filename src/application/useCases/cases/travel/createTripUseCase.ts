import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { Trip } from "@domain/entities/travel/TripEntities";
import Repositories from "@domain/repositories";
import { CreateTripParams } from "@domain/repositories/travel";

// Spec 143: creates a trip (personal or family) with its destinations and travelers.
function createTripUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateTripParams, Trip> {
  return {
    execute: async (params: CreateTripParams) => {
      try {
        return await repositories.travelRepository.createTrip(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createTripUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_trip_use_case",
  };
}

export default createTripUseCase;
