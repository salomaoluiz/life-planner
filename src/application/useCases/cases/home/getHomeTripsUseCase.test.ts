import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getHomeTripsUseCase from "./getHomeTripsUseCase";

const getHomeTrips = jest.fn();
const useCase = getHomeTripsUseCase({
  travelRepository: { getHomeTrips },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getHomeTrips.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getHomeTrips).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getHomeTrips.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "home.getHomeTripsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getHomeTrips.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("home.get_home_trips_use_case");
});
