import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { VisitedPlacesPage } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";
import { GetVisitedPlacesParams } from "@domain/repositories/travel";

// Spec 149: places of a trip and the place categories.
function getVisitedPlacesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetVisitedPlacesParams, VisitedPlacesPage> {
  return {
    execute: async (params: GetVisitedPlacesParams) => {
      try {
        return await repositories.travelRepository.getVisitedPlaces(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getVisitedPlacesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_visited_places_use_case",
  };
}

export default getVisitedPlacesUseCase;
