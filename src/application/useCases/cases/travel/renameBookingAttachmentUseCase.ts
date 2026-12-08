import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { BookingAttachment } from "@domain/entities/travel/TripAttachmentEntities";
import Repositories from "@domain/repositories";
import { RenameBookingAttachmentParams } from "@domain/repositories/travel/travelRepository";

// Spec 152: files attached to a booking.
function renameBookingAttachmentUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  RenameBookingAttachmentParams,
  BookingAttachment
> {
  return {
    execute: async (params: RenameBookingAttachmentParams) => {
      try {
        return await repositories.travelRepository.renameBookingAttachment(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.renameBookingAttachmentUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.rename_booking_attachment_use_case",
  };
}

export default renameBookingAttachmentUseCase;
