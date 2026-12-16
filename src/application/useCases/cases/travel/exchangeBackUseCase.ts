import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";
import Repositories from "@domain/repositories";
import { ExchangeBackParams } from "@domain/repositories/travel";

// Spec 162 FR 8: exchanges a wallet back into an account in R$.
function exchangeBackUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ExchangeBackParams, CurrencyView> {
  return {
    execute: async (params: ExchangeBackParams) => {
      try {
        return await repositories.travelRepository.exchangeBack(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.exchangeBackUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.exchange_back_use_case",
  };
}

export default exchangeBackUseCase;
