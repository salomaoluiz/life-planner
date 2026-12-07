import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PlaceCategory } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";
import { UpdatePlaceCategoryParams } from "@domain/repositories/travel";

// Spec 149: places of a trip and the place categories.
function updatePlaceCategoryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdatePlaceCategoryParams, PlaceCategory> {
  return {
    execute: async (params: UpdatePlaceCategoryParams) => {
      try {
        return await repositories.travelRepository.updatePlaceCategory(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updatePlaceCategoryUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_place_category_use_case",
  };
}

export default updatePlaceCategoryUseCase;
