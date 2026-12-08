import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripBooking } from "@domain/entities/travel/TripBookingEntities";
import Repositories from "@domain/repositories";
import { CreateTripBookingParams } from "@domain/repositories/travel";

// Spec 151: bookings of a trip.
function createTripBookingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateTripBookingParams, TripBooking> {
  return {
    execute: async (params: CreateTripBookingParams) => {
      try {
        return await repositories.travelRepository.createTripBooking(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createTripBookingUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_trip_booking_use_case",
  };
}

export default createTripBookingUseCase;
