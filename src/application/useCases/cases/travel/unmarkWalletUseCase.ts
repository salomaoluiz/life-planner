import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { UnmarkWalletParams } from "@domain/repositories/travel";

// Spec 162 FR 5: removes only the mark; the account and its rows stay.
function unmarkWalletUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UnmarkWalletParams, void> {
  return {
    execute: async (params: UnmarkWalletParams) => {
      try {
        return await repositories.travelRepository.unmarkWallet(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.unmarkWalletUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.unmark_wallet_use_case",
  };
}

export default unmarkWalletUseCase;
