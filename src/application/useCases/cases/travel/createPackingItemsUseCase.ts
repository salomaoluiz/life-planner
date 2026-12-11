import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingItem } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";
import { CreatePackingItemsParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function createPackingItemsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreatePackingItemsParams,
  { items: PackingItem[] }
> {
  return {
    execute: async (params: CreatePackingItemsParams) => {
      try {
        return await repositories.travelRepository.createPackingItems(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createPackingItemsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_packing_items_use_case",
  };
}

export default createPackingItemsUseCase;
