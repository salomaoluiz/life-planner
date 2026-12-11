import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingItem } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";
import { UpdatePackingItemParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function updatePackingItemUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdatePackingItemParams, PackingItem> {
  return {
    execute: async (params: UpdatePackingItemParams) => {
      try {
        return await repositories.travelRepository.updatePackingItem(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updatePackingItemUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_packing_item_use_case",
  };
}

export default updatePackingItemUseCase;
