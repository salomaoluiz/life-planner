import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { AttachmentWrite } from "@domain/entities/travel/TripAttachmentEntities";
import Repositories from "@domain/repositories";
import { UploadBookingAttachmentParams } from "@domain/repositories/travel/travelRepository";

// Spec 152: files attached to a booking.
function uploadBookingAttachmentUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UploadBookingAttachmentParams,
  AttachmentWrite
> {
  return {
    execute: async (params: UploadBookingAttachmentParams) => {
      try {
        return await repositories.travelRepository.uploadBookingAttachment(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.uploadBookingAttachmentUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.upload_booking_attachment_use_case",
  };
}

export default uploadBookingAttachmentUseCase;
