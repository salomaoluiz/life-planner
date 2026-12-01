import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PendingDeliveryAck } from "@domain/entities/notification/NotificationEntity";
import Repositories from "@domain/repositories";

// Spec 131.
function confirmNotificationDeliveriesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<{ acks: PendingDeliveryAck[] }, void> {
  return {
    execute: async (params) => {
      try {
        return await repositories.notificationRepository.confirmDeliveries(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "notification.confirmNotificationDeliveriesUseCase",
          });
        }

        throw error;
      }
    },
    uniqueName: "notification.confirm_notification_deliveries_use_case",
  };
}

export default confirmNotificationDeliveriesUseCase;
