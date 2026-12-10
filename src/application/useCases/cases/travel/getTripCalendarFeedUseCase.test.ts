import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTripCalendarFeedUseCase from "./getTripCalendarFeedUseCase";

const getTripCalendarFeed = jest.fn();
const useCase = getTripCalendarFeedUseCase({
  travelRepository: { getTripCalendarFeed },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getTripCalendarFeed.mockResolvedValue("result");

  expect(await useCase.execute({ tripId: "t" } as never)).toBe("result");
  expect(getTripCalendarFeed).toHaveBeenCalledWith({ tripId: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getTripCalendarFeedUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  getTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
