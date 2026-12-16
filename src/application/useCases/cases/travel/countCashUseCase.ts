import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CountResult } from "@domain/entities/travel/TripCurrencyEntities";
import Repositories from "@domain/repositories";
import { CountCashParams } from "@domain/repositories/travel";

// Spec 162 FR 21: records the difference of a cash count as an unnoted-spending expense of the trip.
function countCashUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CountCashParams, CountResult> {
  return {
    execute: async (params: CountCashParams) => {
      try {
        return await repositories.travelRepository.countCash(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.countCashUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.count_cash_use_case",
  };
}

export default countCashUseCase;
