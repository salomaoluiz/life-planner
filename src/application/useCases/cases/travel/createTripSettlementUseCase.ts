import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SettlementWriteResult } from "@domain/entities/travel/TripSettlementResults";
import Repositories from "@domain/repositories";
import { CreateSettlementParams } from "@domain/repositories/travel";

// Spec 160: records a payment between two groups (and its row in Finances when asked).
function createTripSettlementUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateSettlementParams,
  SettlementWriteResult
> {
  return {
    execute: async (params: CreateSettlementParams) => {
      try {
        return await repositories.travelRepository.createTripSettlement(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createTripSettlementUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_trip_settlement_use_case",
  };
}

export default createTripSettlementUseCase;
