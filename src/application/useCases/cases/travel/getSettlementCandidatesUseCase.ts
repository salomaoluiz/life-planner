import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SettlementCandidates } from "@domain/entities/travel/TripSettlementEntities";
import Repositories from "@domain/repositories";
import { GetSettlementCandidatesParams } from "@domain/repositories/travel";

// Spec 160: the transactions a settlement can be linked to.
function getSettlementCandidatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetSettlementCandidatesParams,
  SettlementCandidates
> {
  return {
    execute: async (params: GetSettlementCandidatesParams) => {
      try {
        return await repositories.travelRepository.getSettlementCandidates(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.getSettlementCandidatesUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_settlement_candidates_use_case",
  };
}

export default getSettlementCandidatesUseCase;
