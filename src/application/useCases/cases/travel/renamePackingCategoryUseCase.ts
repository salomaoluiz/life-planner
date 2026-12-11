import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { RenamePackingCategoryParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function renamePackingCategoryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  RenamePackingCategoryParams,
  { updated: number }
> {
  return {
    execute: async (params: RenamePackingCategoryParams) => {
      try {
        return await repositories.travelRepository.renamePackingCategory(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.renamePackingCategoryUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.rename_packing_category_use_case",
  };
}

export default renamePackingCategoryUseCase;
