import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updatePackingItemUseCase from "./updatePackingItemUseCase";

const updatePackingItem = jest.fn();
const useCase = updatePackingItemUseCase({
  travelRepository: { updatePackingItem },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updatePackingItem.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(updatePackingItem).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updatePackingItem.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.updatePackingItemUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updatePackingItem.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.update_packing_item_use_case");
});
