import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { SavingsSourceCandidates } from "@domain/entities/travel/TripSavingsEntities";
import Repositories from "@domain/repositories";
import { GetSavingsGoalParams } from "@domain/repositories/travel";

// Spec 161 FR 7: the accounts and investments of the trip owner a goal can count.
function getSavingsCandidatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetSavingsGoalParams,
  SavingsSourceCandidates
> {
  return {
    execute: async (params: GetSavingsGoalParams) => {
      try {
        return await repositories.travelRepository.getSavingsCandidates(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getSavingsCandidatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_savings_candidates_use_case",
  };
}

export default getSavingsCandidatesUseCase;
