import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripCompareCandidatesPage } from "@domain/entities/travel/TripReportEntities";
import Repositories from "@domain/repositories";
import { GetCompareCandidatesParams } from "@domain/repositories/travel";

// Spec 148: the trips a comparison can pick.
function getCompareCandidatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetCompareCandidatesParams,
  TripCompareCandidatesPage
> {
  return {
    execute: async (params: GetCompareCandidatesParams) => {
      try {
        return await repositories.travelRepository.getCompareCandidates(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getCompareCandidatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_compare_candidates_use_case",
  };
}

export default getCompareCandidatesUseCase;
