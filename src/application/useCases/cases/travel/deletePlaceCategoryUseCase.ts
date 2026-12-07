import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 149: places of a trip and the place categories.
function deletePlaceCategoryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deletePlaceCategory(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deletePlaceCategoryUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_place_category_use_case",
  };
}

export default deletePlaceCategoryUseCase;
