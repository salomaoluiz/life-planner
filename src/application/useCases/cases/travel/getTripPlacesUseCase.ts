import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripPlacesPage } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";
import { GetTripPlacesParams } from "@domain/repositories/travel";

// Spec 149: places of a trip and the place categories.
function getTripPlacesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripPlacesParams, TripPlacesPage> {
  return {
    execute: async (params: GetTripPlacesParams) => {
      try {
        return await repositories.travelRepository.getTripPlaces(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripPlacesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_places_use_case",
  };
}

export default getTripPlacesUseCase;
