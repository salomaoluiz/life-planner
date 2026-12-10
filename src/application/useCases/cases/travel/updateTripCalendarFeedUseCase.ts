import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripCalendarFeed } from "@domain/entities/travel/TripCalendarEntities";
import Repositories from "@domain/repositories";
import { TripCalendarFeedParams } from "@domain/repositories/travel";

// Spec 153: the private calendar link of a trip and its .ics files.
function updateTripCalendarFeedUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<TripCalendarFeedParams, TripCalendarFeed> {
  return {
    execute: async (params: TripCalendarFeedParams) => {
      try {
        return await repositories.travelRepository.updateTripCalendarFeed(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updateTripCalendarFeedUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_trip_calendar_feed_use_case",
  };
}

export default updateTripCalendarFeedUseCase;
