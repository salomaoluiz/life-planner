import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createTripCalendarFeedUseCase from "./createTripCalendarFeedUseCase";

const createTripCalendarFeed = jest.fn();
const useCase = createTripCalendarFeedUseCase({
  travelRepository: { createTripCalendarFeed },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  createTripCalendarFeed.mockResolvedValue("result");

  expect(await useCase.execute({ tripId: "t" } as never)).toBe("result");
  expect(createTripCalendarFeed).toHaveBeenCalledWith({ tripId: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.createTripCalendarFeedUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  createTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
