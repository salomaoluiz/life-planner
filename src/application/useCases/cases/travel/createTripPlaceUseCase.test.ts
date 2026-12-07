import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createTripPlaceUseCase from "./createTripPlaceUseCase";

const createTripPlace = jest.fn();
const useCase = createTripPlaceUseCase({
  travelRepository: { createTripPlace },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  createTripPlace.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(createTripPlace).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createTripPlace.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.createTripPlaceUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createTripPlace.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.create_trip_place_use_case");
});
