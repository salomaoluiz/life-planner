import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import clearPackingItemPackedUseCase from "./clearPackingItemPackedUseCase";

const clearPackingItemPacked = jest.fn();
const useCase = clearPackingItemPackedUseCase({
  travelRepository: { clearPackingItemPacked },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  clearPackingItemPacked.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(clearPackingItemPacked).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  clearPackingItemPacked.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.clearPackingItemPackedUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  clearPackingItemPacked.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.clear_packing_item_packed_use_case");
});
