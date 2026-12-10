import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CalendarFile } from "@domain/entities/travel/TripCalendarEntities";
import Repositories from "@domain/repositories";
import { DownloadBookingCalendarParams } from "@domain/repositories/travel";

// Spec 153: the private calendar link of a trip and its .ics files.
function downloadBookingCalendarUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  DownloadBookingCalendarParams,
  CalendarFile
> {
  return {
    execute: async (params: DownloadBookingCalendarParams) => {
      try {
        return await repositories.travelRepository.downloadBookingCalendar(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.downloadBookingCalendarUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.download_booking_calendar_use_case",
  };
}

export default downloadBookingCalendarUseCase;
