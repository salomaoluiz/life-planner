import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripBooking } from "@domain/entities/travel/TripBookingEntities";
import Repositories from "@domain/repositories";
import { UpdateTripBookingParams } from "@domain/repositories/travel";

// Spec 151: bookings of a trip.
function updateTripBookingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateTripBookingParams, TripBooking> {
  return {
    execute: async (params: UpdateTripBookingParams) => {
      try {
        return await repositories.travelRepository.updateTripBooking(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updateTripBookingUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_trip_booking_use_case",
  };
}

export default updateTripBookingUseCase;
