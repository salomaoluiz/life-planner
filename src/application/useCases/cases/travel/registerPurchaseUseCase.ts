import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";
import Repositories from "@domain/repositories";
import { RegisterPurchaseParams } from "@domain/repositories/travel";

// Spec 162 FR 7: registers a currency purchase as a Finance transfer linked to the trip.
function registerPurchaseUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<RegisterPurchaseParams, CurrencyView> {
  return {
    execute: async (params: RegisterPurchaseParams) => {
      try {
        return await repositories.travelRepository.registerPurchase(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.registerPurchaseUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.register_purchase_use_case",
  };
}

export default registerPurchaseUseCase;
