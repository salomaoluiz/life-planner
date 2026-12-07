import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PlaceCategory } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";
import { CreatePlaceCategoryParams } from "@domain/repositories/travel";

// Spec 149: places of a trip and the place categories.
function createPlaceCategoryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreatePlaceCategoryParams, PlaceCategory> {
  return {
    execute: async (params: CreatePlaceCategoryParams) => {
      try {
        return await repositories.travelRepository.createPlaceCategory(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createPlaceCategoryUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_place_category_use_case",
  };
}

export default createPlaceCategoryUseCase;
