import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { LinkBookingRowsParams } from "@domain/repositories/travel";

// Spec 151: bookings of a trip.
function linkBookingRowsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  LinkBookingRowsParams,
  { addedToTrip: number; linked: number }
> {
  return {
    execute: async (params: LinkBookingRowsParams) => {
      try {
        return await repositories.travelRepository.linkBookingRows(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.linkBookingRowsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.link_booking_rows_use_case",
  };
}

export default linkBookingRowsUseCase;
