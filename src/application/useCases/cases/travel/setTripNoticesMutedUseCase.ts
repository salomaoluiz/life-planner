import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripNotices } from "@domain/entities/travel/TripNoticeEntities";
import Repositories from "@domain/repositories";

// Spec 157: the personal mute of a trip.
function setTripNoticesMutedUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  { id: string; muted: boolean },
  TripNotices
> {
  return {
    execute: async (params: { id: string; muted: boolean }) => {
      try {
        return await repositories.travelRepository.setTripNoticesMuted(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setTripNoticesMutedUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_trip_notices_muted_use_case",
  };
}

export default setTripNoticesMutedUseCase;
