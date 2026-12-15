import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ShareResult } from "@domain/entities/travel/TripSplitEntities";
import Repositories from "@domain/repositories";
import { SetTripShareParams } from "@domain/repositories/travel";

// Spec 159: shares one expense or marks it as ours.
function setTripShareUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetTripShareParams, ShareResult> {
  return {
    execute: async (params: SetTripShareParams) => {
      try {
        return await repositories.travelRepository.setTripShare(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setTripShareUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_trip_share_use_case",
  };
}

export default setTripShareUseCase;
