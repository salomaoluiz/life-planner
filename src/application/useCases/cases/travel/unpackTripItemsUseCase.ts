import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { UnpackTripItemsParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function unpackTripItemsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UnpackTripItemsParams,
  { unpacked: number }
> {
  return {
    execute: async (params: UnpackTripItemsParams) => {
      try {
        return await repositories.travelRepository.unpackTripItems(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.unpackTripItemsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.unpack_trip_items_use_case",
  };
}

export default unpackTripItemsUseCase;
