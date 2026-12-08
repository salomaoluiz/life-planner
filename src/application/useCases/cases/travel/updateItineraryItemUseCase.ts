import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ItineraryWriteResult } from "@domain/entities/travel/TripItineraryEntities";
import Repositories from "@domain/repositories";
import { UpdateItineraryItemParams } from "@domain/repositories/travel";

// Spec 150: the day-by-day itinerary of a trip.
function updateItineraryItemUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdateItineraryItemParams,
  ItineraryWriteResult
> {
  return {
    execute: async (params: UpdateItineraryItemParams) => {
      try {
        return await repositories.travelRepository.updateItineraryItem(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updateItineraryItemUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_itinerary_item_use_case",
  };
}

export default updateItineraryItemUseCase;
