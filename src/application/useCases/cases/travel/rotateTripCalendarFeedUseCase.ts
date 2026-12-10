import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripCalendarFeed } from "@domain/entities/travel/TripCalendarEntities";
import Repositories from "@domain/repositories";

// Spec 153: the private calendar link of a trip and its .ics files.
function rotateTripCalendarFeedUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, TripCalendarFeed> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.rotateTripCalendarFeed(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.rotateTripCalendarFeedUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.rotate_trip_calendar_feed_use_case",
  };
}

export default rotateTripCalendarFeedUseCase;
