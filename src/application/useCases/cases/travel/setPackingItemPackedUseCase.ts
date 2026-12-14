import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingItem } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";

// Spec 156: the packing list of a trip and its packing templates.
function setPackingItemPackedUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, PackingItem> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.setPackingItemPacked(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setPackingItemPackedUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_packing_item_packed_use_case",
  };
}

export default setPackingItemPackedUseCase;
