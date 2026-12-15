import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripSplit } from "@domain/entities/travel/TripSplitEntities";
import Repositories from "@domain/repositories";
import { GetTripSplitParams } from "@domain/repositories/travel";

// Spec 159: the balances of the split of a trip.
function getTripSplitUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripSplitParams, TripSplit> {
  return {
    execute: async (params: GetTripSplitParams) => {
      try {
        return await repositories.travelRepository.getTripSplit(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripSplitUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_split_use_case",
  };
}

export default getTripSplitUseCase;
