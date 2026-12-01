import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import confirmNotificationDeliveriesUseCase from "./confirmNotificationDeliveriesUseCase";

const confirmDeliveries = jest.fn();
const useCase = confirmNotificationDeliveriesUseCase({
  notificationRepository: { confirmDeliveries },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  confirmDeliveries.mockResolvedValue("result");

  expect(await useCase.execute({ acks: [] })).toBe("result");
  expect(confirmDeliveries).toHaveBeenCalledWith({ acks: [] });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  confirmDeliveries.mockRejectedValue(error);

  await expect(useCase.execute({ acks: [] })).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "notification.confirmNotificationDeliveriesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  confirmDeliveries.mockRejectedValue(error);

  await expect(useCase.execute({ acks: [] })).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "notification.confirm_notification_deliveries_use_case",
  );
});
