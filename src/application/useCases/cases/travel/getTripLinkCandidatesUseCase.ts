import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripLinkCandidatesPage } from "@domain/entities/travel/TripExpenseEntities";
import Repositories from "@domain/repositories";
import { GetTripLinkCandidatesParams } from "@domain/repositories/travel";

// Spec 144 rule 11: one page of the groups that can be brought into the trip.
function getTripLinkCandidatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetTripLinkCandidatesParams,
  TripLinkCandidatesPage
> {
  return {
    execute: async (params: GetTripLinkCandidatesParams) => {
      try {
        return await repositories.travelRepository.getTripLinkCandidates(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripLinkCandidatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_link_candidates_use_case",
  };
}

export default getTripLinkCandidatesUseCase;
