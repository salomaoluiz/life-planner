import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { Itinerary } from "@domain/entities/travel/TripItineraryEntities";
import Repositories from "@domain/repositories";
import { GetItineraryParams } from "@domain/repositories/travel";

// Spec 150: the day-by-day itinerary of a trip.
function getItineraryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetItineraryParams, Itinerary> {
  return {
    execute: async (params: GetItineraryParams) => {
      try {
        return await repositories.travelRepository.getItinerary(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getItineraryUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_itinerary_use_case",
  };
}

export default getItineraryUseCase;
