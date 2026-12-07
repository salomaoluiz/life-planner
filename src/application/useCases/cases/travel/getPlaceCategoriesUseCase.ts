import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PlaceCategoriesResult } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";
import { GetPlaceCategoriesParams } from "@domain/repositories/travel";

// Spec 149: places of a trip and the place categories.
function getPlaceCategoriesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetPlaceCategoriesParams,
  PlaceCategoriesResult
> {
  return {
    execute: async (params: GetPlaceCategoriesParams) => {
      try {
        return await repositories.travelRepository.getPlaceCategories(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getPlaceCategoriesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_place_categories_use_case",
  };
}

export default getPlaceCategoriesUseCase;
