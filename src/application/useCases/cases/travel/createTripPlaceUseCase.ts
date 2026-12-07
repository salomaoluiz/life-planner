import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PlaceWriteResult } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";
import { CreateTripPlaceParams } from "@domain/repositories/travel";

// Spec 149: places of a trip and the place categories.
function createTripPlaceUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateTripPlaceParams, PlaceWriteResult> {
  return {
    execute: async (params: CreateTripPlaceParams) => {
      try {
        return await repositories.travelRepository.createTripPlace(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createTripPlaceUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_trip_place_use_case",
  };
}

export default createTripPlaceUseCase;
