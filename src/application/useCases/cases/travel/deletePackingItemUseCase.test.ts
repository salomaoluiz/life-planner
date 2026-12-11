import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deletePackingItemUseCase from "./deletePackingItemUseCase";

const deletePackingItem = jest.fn();
const useCase = deletePackingItemUseCase({
  travelRepository: { deletePackingItem },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deletePackingItem.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(deletePackingItem).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deletePackingItem.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deletePackingItemUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deletePackingItem.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_packing_item_use_case");
});
