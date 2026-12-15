import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SplitItemsPage } from "@domain/entities/travel/TripSplitEntities";
import Repositories from "@domain/repositories";
import { GetSplitItemsParams } from "@domain/repositories/travel";

// Spec 159: the targets of the split screen, newest first.
function getSplitItemsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetSplitItemsParams, SplitItemsPage> {
  return {
    execute: async (params: GetSplitItemsParams) => {
      try {
        return await repositories.travelRepository.getSplitItems(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getSplitItemsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_split_items_use_case",
  };
}

export default getSplitItemsUseCase;
