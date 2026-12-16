import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";
import Repositories from "@domain/repositories";
import { MarkWalletParams } from "@domain/repositories/travel";

// Spec 162 FR 4, 9: marks an account as a wallet, optionally with its opening rate.
function markWalletUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<MarkWalletParams, CurrencyView> {
  return {
    execute: async (params: MarkWalletParams) => {
      try {
        return await repositories.travelRepository.markWallet(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.markWalletUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.mark_wallet_use_case",
  };
}

export default markWalletUseCase;
