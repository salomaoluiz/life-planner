import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTravelModeUseCase from "./getTravelModeUseCase";

const getTravelMode = jest.fn();
const useCase = getTravelModeUseCase({
  travelRepository: { getTravelMode },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getTravelMode.mockResolvedValue("result");

  expect(await useCase.execute()).toBe("result");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTravelMode.mockRejectedValue(error);

  await expect(useCase.execute()).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getTravelModeUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getTravelMode.mockRejectedValue(error);

  await expect(useCase.execute()).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_travel_mode_use_case");
});
