import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setItineraryDayUseCase from "./setItineraryDayUseCase";

const setItineraryDay = jest.fn();
const useCase = setItineraryDayUseCase({
  travelRepository: { setItineraryDay },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setItineraryDay.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(setItineraryDay).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setItineraryDay.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setItineraryDayUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setItineraryDay.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.set_itinerary_day_use_case");
});
