import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getBookingAttachmentsUseCase from "./getBookingAttachmentsUseCase";

const getBookingAttachments = jest.fn();
const useCase = getBookingAttachmentsUseCase({
  travelRepository: { getBookingAttachments },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getBookingAttachments.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getBookingAttachments).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getBookingAttachments.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getBookingAttachmentsUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  getBookingAttachments.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
