import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteTripPlaceUseCase from "./deleteTripPlaceUseCase";

const deleteTripPlace = jest.fn();
const useCase = deleteTripPlaceUseCase({
  travelRepository: { deleteTripPlace },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteTripPlace.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(deleteTripPlace).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteTripPlace.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteTripPlaceUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteTripPlace.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_trip_place_use_case");
});
