import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import uploadBookingAttachmentUseCase from "./uploadBookingAttachmentUseCase";

const uploadBookingAttachment = jest.fn();
const useCase = uploadBookingAttachmentUseCase({
  travelRepository: { uploadBookingAttachment },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  uploadBookingAttachment.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(uploadBookingAttachment).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  uploadBookingAttachment.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.uploadBookingAttachmentUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  uploadBookingAttachment.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
