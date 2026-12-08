import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import reorderBookingAttachmentsUseCase from "./reorderBookingAttachmentsUseCase";

const reorderBookingAttachments = jest.fn();
const useCase = reorderBookingAttachmentsUseCase({
  travelRepository: { reorderBookingAttachments },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  reorderBookingAttachments.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(reorderBookingAttachments).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  reorderBookingAttachments.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.reorderBookingAttachmentsUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  reorderBookingAttachments.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
