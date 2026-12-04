import { IUseCaseFactoryWithoutParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TravelMode } from "@domain/entities/travel/TripEntities";
import Repositories from "@domain/repositories";

// Spec 145 FR 4: the trips whose travel mode is on for the caller (the finance forms default to the first).
function getTravelModeUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithoutParamResponse<TravelMode> {
  return {
    execute: async () => {
      try {
        return await repositories.travelRepository.getTravelMode();
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTravelModeUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_travel_mode_use_case",
  };
}

export default getTravelModeUseCase;
