import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SavedItineraryDay } from "@domain/entities/travel/TripItineraryEntities";
import Repositories from "@domain/repositories";
import { SetItineraryDayParams } from "@domain/repositories/travel";

// Spec 150: the day-by-day itinerary of a trip.
function setItineraryDayUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetItineraryDayParams,
  null | SavedItineraryDay
> {
  return {
    execute: async (params: SetItineraryDayParams) => {
      try {
        return await repositories.travelRepository.setItineraryDay(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setItineraryDayUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_itinerary_day_use_case",
  };
}

export default setItineraryDayUseCase;
