import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { UnlinkBookingRowParams } from "@domain/repositories/travel";

// Spec 151: bookings of a trip.
function unlinkBookingRowUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UnlinkBookingRowParams, void> {
  return {
    execute: async (params: UnlinkBookingRowParams) => {
      try {
        return await repositories.travelRepository.unlinkBookingRow(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.unlinkBookingRowUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.unlink_booking_row_use_case",
  };
}

export default unlinkBookingRowUseCase;
