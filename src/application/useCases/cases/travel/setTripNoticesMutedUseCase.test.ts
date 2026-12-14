import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setTripNoticesMutedUseCase from "./setTripNoticesMutedUseCase";

const setTripNoticesMuted = jest.fn();
const useCase = setTripNoticesMutedUseCase({
  travelRepository: { setTripNoticesMuted },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setTripNoticesMuted.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t", muted: true } as never)).toBe(
    "result",
  );
  expect(setTripNoticesMuted).toHaveBeenCalledWith({ id: "t", muted: true });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setTripNoticesMuted.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t", muted: true } as never)).rejects.toBe(
    error,
  );
  expect(error.context).toMatchObject({
    useCase: "travel.setTripNoticesMutedUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  setTripNoticesMuted.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t", muted: true } as never)).rejects.toBe(
    error,
  );
});
