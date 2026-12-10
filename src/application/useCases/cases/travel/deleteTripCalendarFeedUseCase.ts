import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 153: the private calendar link of a trip and its .ics files.
function deleteTripCalendarFeedUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteTripCalendarFeed(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteTripCalendarFeedUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_trip_calendar_feed_use_case",
  };
}

export default deleteTripCalendarFeedUseCase;
