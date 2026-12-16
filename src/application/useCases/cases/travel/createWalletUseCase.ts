import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";
import Repositories from "@domain/repositories";
import { CreateWalletParams } from "@domain/repositories/travel";

// Spec 162 FR 3: creates a cash account in the trip currency and marks it as a wallet.
function createWalletUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateWalletParams, CurrencyView> {
  return {
    execute: async (params: CreateWalletParams) => {
      try {
        return await repositories.travelRepository.createWallet(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createWalletUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_wallet_use_case",
  };
}

export default createWalletUseCase;
