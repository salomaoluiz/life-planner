import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createTripUseCase from "./createTripUseCase";

const createTrip = jest.fn();
const useCase = createTripUseCase({
  travelRepository: { createTrip },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  createTrip.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(createTrip).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createTrip.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({ useCase: "travel.createTripUseCase" });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createTrip.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.create_trip_use_case");
});
