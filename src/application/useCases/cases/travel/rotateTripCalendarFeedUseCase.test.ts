import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import rotateTripCalendarFeedUseCase from "./rotateTripCalendarFeedUseCase";

const rotateTripCalendarFeed = jest.fn();
const useCase = rotateTripCalendarFeedUseCase({
  travelRepository: { rotateTripCalendarFeed },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  rotateTripCalendarFeed.mockResolvedValue("result");

  expect(await useCase.execute({ tripId: "t" } as never)).toBe("result");
  expect(rotateTripCalendarFeed).toHaveBeenCalledWith({ tripId: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  rotateTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.rotateTripCalendarFeedUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  rotateTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
