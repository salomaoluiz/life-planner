import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setPackingItemPackedUseCase from "./setPackingItemPackedUseCase";

const setPackingItemPacked = jest.fn();
const useCase = setPackingItemPackedUseCase({
  travelRepository: { setPackingItemPacked },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setPackingItemPacked.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(setPackingItemPacked).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setPackingItemPacked.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setPackingItemPackedUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setPackingItemPacked.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.set_packing_item_packed_use_case");
});
