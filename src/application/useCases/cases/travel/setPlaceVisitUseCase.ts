import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripPlace } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";
import { SetPlaceVisitParams } from "@domain/repositories/travel";

// Spec 149: places of a trip and the place categories.
function setPlaceVisitUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetPlaceVisitParams, TripPlace> {
  return {
    execute: async (params: SetPlaceVisitParams) => {
      try {
        return await repositories.travelRepository.setPlaceVisit(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setPlaceVisitUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_place_visit_use_case",
  };
}

export default setPlaceVisitUseCase;
