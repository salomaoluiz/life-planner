import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getVisitedPlacesUseCase from "./getVisitedPlacesUseCase";

const getVisitedPlaces = jest.fn();
const useCase = getVisitedPlacesUseCase({
  travelRepository: { getVisitedPlaces },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getVisitedPlaces.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getVisitedPlaces).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getVisitedPlaces.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getVisitedPlacesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getVisitedPlaces.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_visited_places_use_case");
});
