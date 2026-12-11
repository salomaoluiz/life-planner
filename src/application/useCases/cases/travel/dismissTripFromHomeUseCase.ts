import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { DismissTripFromHomeParams } from "@domain/repositories/travel";

// Spec 154 FR 16: hides the card of a finished trip from the Home of the caller.
function dismissTripFromHomeUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<DismissTripFromHomeParams, void> {
  return {
    execute: async (params: DismissTripFromHomeParams) => {
      try {
        return await repositories.travelRepository.dismissTripFromHome(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.dismissTripFromHomeUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.dismiss_trip_from_home_use_case",
  };
}

export default dismissTripFromHomeUseCase;
