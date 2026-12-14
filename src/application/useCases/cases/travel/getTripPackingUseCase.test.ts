import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTripPackingUseCase from "./getTripPackingUseCase";

const getTripPacking = jest.fn();
const useCase = getTripPackingUseCase({
  travelRepository: { getTripPacking },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getTripPacking.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(getTripPacking).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTripPacking.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getTripPackingUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getTripPacking.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_trip_packing_use_case");
});
