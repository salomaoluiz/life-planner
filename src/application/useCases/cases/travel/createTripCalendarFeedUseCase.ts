import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripCalendarFeed } from "@domain/entities/travel/TripCalendarEntities";
import Repositories from "@domain/repositories";
import { TripCalendarFeedParams } from "@domain/repositories/travel";

// Spec 153: the private calendar link of a trip and its .ics files.
function createTripCalendarFeedUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<TripCalendarFeedParams, TripCalendarFeed> {
  return {
    execute: async (params: TripCalendarFeedParams) => {
      try {
        return await repositories.travelRepository.createTripCalendarFeed(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createTripCalendarFeedUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_trip_calendar_feed_use_case",
  };
}

export default createTripCalendarFeedUseCase;
