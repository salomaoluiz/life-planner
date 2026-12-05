import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { SetTravelModeParams } from "@domain/repositories/travel";

// Spec 145 FR 2: turns the travel mode of the caller on a trip on or off.
function setTravelModeUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetTravelModeParams, void> {
  return {
    execute: async (params: SetTravelModeParams) => {
      try {
        return await repositories.travelRepository.setTravelMode(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setTravelModeUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_travel_mode_use_case",
  };
}

export default setTravelModeUseCase;
