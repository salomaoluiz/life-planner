import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SettlementWaiveResult } from "@domain/entities/travel/TripSettlementResults";
import Repositories from "@domain/repositories";
import { WaiveDebtParams } from "@domain/repositories/travel";

// Spec 160: waives the debt of a group with WAIVED settlements.
function waiveTripDebtUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<WaiveDebtParams, SettlementWaiveResult> {
  return {
    execute: async (params: WaiveDebtParams) => {
      try {
        return await repositories.travelRepository.waiveTripDebt(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.waiveTripDebtUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.waive_trip_debt_use_case",
  };
}

export default waiveTripDebtUseCase;
