import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CalendarFile } from "@domain/entities/travel/TripCalendarEntities";
import Repositories from "@domain/repositories";
import { DownloadTripCalendarParams } from "@domain/repositories/travel";

// Spec 153: the private calendar link of a trip and its .ics files.
function downloadTripCalendarUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<DownloadTripCalendarParams, CalendarFile> {
  return {
    execute: async (params: DownloadTripCalendarParams) => {
      try {
        return await repositories.travelRepository.downloadTripCalendar(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.downloadTripCalendarUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.download_trip_calendar_use_case",
  };
}

export default downloadTripCalendarUseCase;
