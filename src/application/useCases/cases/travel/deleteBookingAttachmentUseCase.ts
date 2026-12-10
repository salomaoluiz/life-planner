import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 152: files attached to a booking.
function deleteBookingAttachmentUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteBookingAttachment(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.deleteBookingAttachmentUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_booking_attachment_use_case",
  };
}

export default deleteBookingAttachmentUseCase;
