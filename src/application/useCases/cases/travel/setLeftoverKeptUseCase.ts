import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripClosing } from "@domain/entities/travel/TripClosingEntities";
import Repositories from "@domain/repositories";
import { SetLeftoverKeptParams } from "@domain/repositories/travel";

// Spec 163: Keeps a wallet leftover for the next trip, or brings it back.
function setLeftoverKeptUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetLeftoverKeptParams, TripClosing> {
  return {
    execute: async (params: SetLeftoverKeptParams) => {
      try {
        return await repositories.travelRepository.setLeftoverKept(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setLeftoverKeptUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_leftover_kept_use_case",
  };
}

export default setLeftoverKeptUseCase;
