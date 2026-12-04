import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTripsUseCase from "./getTripsUseCase";

const getTrips = jest.fn();
const useCase = getTripsUseCase({
  travelRepository: { getTrips },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getTrips.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getTrips).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTrips.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({ useCase: "travel.getTripsUseCase" });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getTrips.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_trips_use_case");
});
