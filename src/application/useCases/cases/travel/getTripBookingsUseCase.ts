import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripBookingsPage } from "@domain/entities/travel/TripBookingEntities";
import Repositories from "@domain/repositories";
import { GetTripBookingsParams } from "@domain/repositories/travel";

// Spec 151: bookings of a trip.
function getTripBookingsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripBookingsParams, TripBookingsPage> {
  return {
    execute: async (params: GetTripBookingsParams) => {
      try {
        return await repositories.travelRepository.getTripBookings(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripBookingsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_bookings_use_case",
  };
}

export default getTripBookingsUseCase;
