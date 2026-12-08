import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { BookingCandidatesPage } from "@domain/entities/travel/TripBookingEntities";
import Repositories from "@domain/repositories";
import { GetBookingCandidatesParams } from "@domain/repositories/travel";

// Spec 151: bookings of a trip.
function getBookingCandidatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetBookingCandidatesParams,
  BookingCandidatesPage
> {
  return {
    execute: async (params: GetBookingCandidatesParams) => {
      try {
        return await repositories.travelRepository.getBookingCandidates(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getBookingCandidatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_booking_candidates_use_case",
  };
}

export default getBookingCandidatesUseCase;
