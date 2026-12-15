import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { BulkSharesResult } from "@domain/entities/travel/TripSplitEntities";
import Repositories from "@domain/repositories";
import { BulkTripSharesParams } from "@domain/repositories/travel";

// Spec 159: split equally, mark as ours or send back to "without split" on many targets.
function bulkTripSharesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<BulkTripSharesParams, BulkSharesResult> {
  return {
    execute: async (params: BulkTripSharesParams) => {
      try {
        return await repositories.travelRepository.bulkTripShares(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.bulkTripSharesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.bulk_trip_shares_use_case",
  };
}

export default bulkTripSharesUseCase;
