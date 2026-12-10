import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import linkBookingAttachmentUseCase from "./linkBookingAttachmentUseCase";

const linkBookingAttachment = jest.fn();
const useCase = linkBookingAttachmentUseCase({
  travelRepository: { linkBookingAttachment },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  linkBookingAttachment.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(linkBookingAttachment).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  linkBookingAttachment.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.linkBookingAttachmentUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  linkBookingAttachment.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
