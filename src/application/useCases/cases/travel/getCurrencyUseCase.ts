import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";
import Repositories from "@domain/repositories";
import { GetCurrencyParams } from "@domain/repositories/travel";

// Spec 162: the exchange and wallets view of a trip.
function getCurrencyUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetCurrencyParams, CurrencyView> {
  return {
    execute: async (params: GetCurrencyParams) => {
      try {
        return await repositories.travelRepository.getCurrency(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getCurrencyUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_currency_use_case",
  };
}

export default getCurrencyUseCase;
