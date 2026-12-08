import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getItinerarySummaryUseCase from "./getItinerarySummaryUseCase";

const getItinerarySummary = jest.fn();
const useCase = getItinerarySummaryUseCase({
  travelRepository: { getItinerarySummary },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getItinerarySummary.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getItinerarySummary).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getItinerarySummary.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getItinerarySummaryUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getItinerarySummary.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_itinerary_summary_use_case");
});
