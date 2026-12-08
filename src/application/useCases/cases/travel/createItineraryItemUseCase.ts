import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import {
  DayOrder,
  ItineraryItem,
} from "@domain/entities/travel/TripItineraryEntities";
import Repositories from "@domain/repositories";
import { CreateItineraryItemParams } from "@domain/repositories/travel";

// Spec 150: the day-by-day itinerary of a trip.
function createItineraryItemUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateItineraryItemParams,
  { day: DayOrder; item: ItineraryItem }
> {
  return {
    execute: async (params: CreateItineraryItemParams) => {
      try {
        return await repositories.travelRepository.createItineraryItem(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createItineraryItemUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_itinerary_item_use_case",
  };
}

export default createItineraryItemUseCase;
