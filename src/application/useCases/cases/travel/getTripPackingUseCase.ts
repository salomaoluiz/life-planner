import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripPacking } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";
import { GetTripPackingParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function getTripPackingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripPackingParams, TripPacking> {
  return {
    execute: async (params: GetTripPackingParams) => {
      try {
        return await repositories.travelRepository.getTripPacking(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripPackingUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_packing_use_case",
  };
}

export default getTripPackingUseCase;
