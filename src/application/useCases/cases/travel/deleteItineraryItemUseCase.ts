import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 150: the day-by-day itinerary of a trip.
function deleteItineraryItemUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteItineraryItem(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteItineraryItemUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_itinerary_item_use_case",
  };
}

export default deleteItineraryItemUseCase;
