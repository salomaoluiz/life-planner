import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { BookingAttachments } from "@domain/entities/travel/TripAttachmentEntities";
import Repositories from "@domain/repositories";

// Spec 152: files attached to a booking.
function getBookingAttachmentsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, BookingAttachments> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.getBookingAttachments(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getBookingAttachmentsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_booking_attachments_use_case",
  };
}

export default getBookingAttachmentsUseCase;
