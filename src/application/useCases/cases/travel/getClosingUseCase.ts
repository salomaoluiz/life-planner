import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripClosing } from "@domain/entities/travel/TripClosingEntities";
import Repositories from "@domain/repositories";
import { GetClosingParams } from "@domain/repositories/travel";

// Spec 163: The closing view of a trip.
function getClosingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetClosingParams, TripClosing> {
  return {
    execute: async (params: GetClosingParams) => {
      try {
        return await repositories.travelRepository.getClosing(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getClosingUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_closing_use_case",
  };
}

export default getClosingUseCase;
