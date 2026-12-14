import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripNotices } from "@domain/entities/travel/TripNoticeEntities";
import Repositories from "@domain/repositories";

// Spec 157: the notices of a trip for the requester.
function getTripNoticesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, TripNotices> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.getTripNotices(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripNoticesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_notices_use_case",
  };
}

export default getTripNoticesUseCase;
