import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTripNoticesUseCase from "./getTripNoticesUseCase";

const getTripNotices = jest.fn();
const useCase = getTripNoticesUseCase({
  travelRepository: { getTripNotices },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getTripNotices.mockResolvedValue("result");

  expect(await useCase.execute("t" as never)).toBe("result");
  expect(getTripNotices).toHaveBeenCalledWith("t");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTripNotices.mockRejectedValue(error);

  await expect(useCase.execute("t" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getTripNoticesUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  getTripNotices.mockRejectedValue(error);

  await expect(useCase.execute("t" as never)).rejects.toBe(error);
});
