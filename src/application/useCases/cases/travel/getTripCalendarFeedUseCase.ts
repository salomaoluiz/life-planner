import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripCalendarState } from "@domain/entities/travel/TripCalendarEntities";
import Repositories from "@domain/repositories";

// Spec 153: the private calendar link of a trip and its .ics files.
function getTripCalendarFeedUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, TripCalendarState> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.getTripCalendarFeed(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripCalendarFeedUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_calendar_feed_use_case",
  };
}

export default getTripCalendarFeedUseCase;
