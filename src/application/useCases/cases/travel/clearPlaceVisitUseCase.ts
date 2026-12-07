import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripPlace } from "@domain/entities/travel/TripPlaceEntities";
import Repositories from "@domain/repositories";

// Spec 149: places of a trip and the place categories.
function clearPlaceVisitUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, TripPlace> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.clearPlaceVisit(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.clearPlaceVisitUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.clear_place_visit_use_case",
  };
}

export default clearPlaceVisitUseCase;
