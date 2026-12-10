import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteBookingAttachmentUseCase from "./deleteBookingAttachmentUseCase";

const deleteBookingAttachment = jest.fn();
const useCase = deleteBookingAttachmentUseCase({
  travelRepository: { deleteBookingAttachment },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteBookingAttachment.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(deleteBookingAttachment).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteBookingAttachment.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteBookingAttachmentUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  deleteBookingAttachment.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
