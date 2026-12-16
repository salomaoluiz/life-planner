import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { WalletCandidate } from "@domain/entities/travel/TripCurrencyEntities";
import Repositories from "@domain/repositories";
import { GetCurrencyParams } from "@domain/repositories/travel";

// Spec 162 FR 4: the accounts that can be marked as a wallet.
function getWalletCandidatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetCurrencyParams, WalletCandidate[]> {
  return {
    execute: async (params: GetCurrencyParams) => {
      try {
        return await repositories.travelRepository.getWalletCandidates(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getWalletCandidatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_wallet_candidates_use_case",
  };
}

export default getWalletCandidatesUseCase;
