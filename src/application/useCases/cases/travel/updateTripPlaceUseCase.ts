import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PlaceWriteResult } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";
import { UpdateTripPlaceParams } from "@domain/repositories/travel";

// Spec 149: places of a trip and the place categories.
function updateTripPlaceUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateTripPlaceParams, PlaceWriteResult> {
  return {
    execute: async (params: UpdateTripPlaceParams) => {
      try {
        return await repositories.travelRepository.updateTripPlace(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updateTripPlaceUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_trip_place_use_case",
  };
}

export default updateTripPlaceUseCase;
