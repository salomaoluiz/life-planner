import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteTripCalendarFeedUseCase from "./deleteTripCalendarFeedUseCase";

const deleteTripCalendarFeed = jest.fn();
const useCase = deleteTripCalendarFeedUseCase({
  travelRepository: { deleteTripCalendarFeed },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteTripCalendarFeed.mockResolvedValue("result");

  expect(await useCase.execute({ tripId: "t" } as never)).toBe("result");
  expect(deleteTripCalendarFeed).toHaveBeenCalledWith({ tripId: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteTripCalendarFeedUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  deleteTripCalendarFeed.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
