import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SettlementsPage } from "@domain/entities/travel/TripSettlementEntities";
import Repositories from "@domain/repositories";
import { GetSettlementsParams } from "@domain/repositories/travel";

// Spec 160: the settlements of a trip, newest first.
function getTripSettlementsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetSettlementsParams, SettlementsPage> {
  return {
    execute: async (params: GetSettlementsParams) => {
      try {
        return await repositories.travelRepository.getTripSettlements(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripSettlementsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_settlements_use_case",
  };
}

export default getTripSettlementsUseCase;
