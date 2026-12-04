import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { UnlinkTripRowParams } from "@domain/repositories/travel";

// Spec 144 rule 14: the row (or its group, by scope) leaves the trip; the transaction stays in Finances.
function unlinkTripRowUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UnlinkTripRowParams, void> {
  return {
    execute: async (params: UnlinkTripRowParams) => {
      try {
        return await repositories.travelRepository.unlinkTripRow(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.unlinkTripRowUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.unlink_trip_row_use_case",
  };
}

export default unlinkTripRowUseCase;
