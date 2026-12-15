import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SettlementWriteResult } from "@domain/entities/travel/TripSettlementResults";
import Repositories from "@domain/repositories";
import { UpdateSettlementParams } from "@domain/repositories/travel";

// Spec 160: edits a settlement (amount, date, note, finance mode).
function updateTripSettlementUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdateSettlementParams,
  SettlementWriteResult
> {
  return {
    execute: async (params: UpdateSettlementParams) => {
      try {
        return await repositories.travelRepository.updateTripSettlement(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updateTripSettlementUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_trip_settlement_use_case",
  };
}

export default updateTripSettlementUseCase;
