import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { DayOrder } from "@domain/entities/travel/TripItineraryEntities";
import Repositories from "@domain/repositories";
import { ReorderItineraryDayParams } from "@domain/repositories/travel";

// Spec 150: the day-by-day itinerary of a trip.
function reorderItineraryDayUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ReorderItineraryDayParams, DayOrder> {
  return {
    execute: async (params: ReorderItineraryDayParams) => {
      try {
        return await repositories.travelRepository.reorderItineraryDay(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.reorderItineraryDayUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.reorder_itinerary_day_use_case",
  };
}

export default reorderItineraryDayUseCase;
