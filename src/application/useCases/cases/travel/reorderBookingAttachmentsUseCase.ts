import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { ReorderBookingAttachmentsParams } from "@domain/repositories/travel/travelRepository";

// Spec 152: files attached to a booking.
function reorderBookingAttachmentsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ReorderBookingAttachmentsParams, void> {
  return {
    execute: async (params: ReorderBookingAttachmentsParams) => {
      try {
        return await repositories.travelRepository.reorderBookingAttachments(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.reorderBookingAttachmentsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.reorder_booking_attachments_use_case",
  };
}

export default reorderBookingAttachmentsUseCase;
