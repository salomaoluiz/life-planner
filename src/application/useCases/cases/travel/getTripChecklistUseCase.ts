import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripChecklist } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";
import { GetTripChecklistParams } from "@domain/repositories/travel";

// Spec 155: the preparation checklist of a trip and its templates.
function getTripChecklistUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripChecklistParams, TripChecklist> {
  return {
    execute: async (params: GetTripChecklistParams) => {
      try {
        return await repositories.travelRepository.getTripChecklist(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripChecklistUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_checklist_use_case",
  };
}

export default getTripChecklistUseCase;
