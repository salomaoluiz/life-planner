import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ItinerarySummary } from "@domain/entities/travel/TripItineraryEntities";
import Repositories from "@domain/repositories";
import { GetItineraryParams } from "@domain/repositories/travel";

// Spec 150: the day-by-day itinerary of a trip.
function getItinerarySummaryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetItineraryParams, ItinerarySummary> {
  return {
    execute: async (params: GetItineraryParams) => {
      try {
        return await repositories.travelRepository.getItinerarySummary(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getItinerarySummaryUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_itinerary_summary_use_case",
  };
}

export default getItinerarySummaryUseCase;
