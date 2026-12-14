import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import unpackTripItemsUseCase from "./unpackTripItemsUseCase";

const unpackTripItems = jest.fn();
const useCase = unpackTripItemsUseCase({
  travelRepository: { unpackTripItems },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  unpackTripItems.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(unpackTripItems).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  unpackTripItems.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.unpackTripItemsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  unpackTripItems.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.unpack_trip_items_use_case");
});
