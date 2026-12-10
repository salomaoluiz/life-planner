import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateTripCalendarFeedUseCase from "./updateTripCalendarFeedUseCase";

const updateTripCalendarFeed = jest.fn();
const useCase = updateTripCalendarFeedUseCase({
  travelRepository: { updateTripCalendarFeed },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateTripCalendarFeed.mockResolvedValue("result");

  expect(await useCase.execute({ tripId: "t" } as never)).toBe("result");
  expect(updateTripCalendarFeed).toHaveBeenCalledWith({ tripId: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.updateTripCalendarFeedUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  updateTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
