import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { AttachmentLink } from "@domain/entities/travel/TripAttachmentEntities";
import Repositories from "@domain/repositories";
import { LinkBookingAttachmentParams } from "@domain/repositories/travel/travelRepository";

// Spec 152: files attached to a booking.
function linkBookingAttachmentUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  LinkBookingAttachmentParams,
  AttachmentLink
> {
  return {
    execute: async (params: LinkBookingAttachmentParams) => {
      try {
        return await repositories.travelRepository.linkBookingAttachment(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.linkBookingAttachmentUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.link_booking_attachment_use_case",
  };
}

export default linkBookingAttachmentUseCase;
