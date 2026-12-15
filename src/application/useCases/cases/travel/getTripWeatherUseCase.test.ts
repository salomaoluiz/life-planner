import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTripWeatherUseCase from "./getTripWeatherUseCase";

const getTripWeather = jest.fn();
const useCase = getTripWeatherUseCase({
  travelRepository: { getTripWeather },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getTripWeather.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(getTripWeather).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTripWeather.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getTripWeatherUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  getTripWeather.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
