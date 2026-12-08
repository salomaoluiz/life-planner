import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { BookingDetail } from "@domain/entities/travel/TripBookingEntities";
import Repositories from "@domain/repositories";

// Spec 151: bookings of a trip.
function getTripBookingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, BookingDetail> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.getTripBooking(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripBookingUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_booking_use_case",
  };
}

export default getTripBookingUseCase;
