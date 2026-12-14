import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import renamePackingCategoryUseCase from "./renamePackingCategoryUseCase";

const renamePackingCategory = jest.fn();
const useCase = renamePackingCategoryUseCase({
  travelRepository: { renamePackingCategory },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  renamePackingCategory.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(renamePackingCategory).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  renamePackingCategory.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.renamePackingCategoryUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  renamePackingCategory.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.rename_packing_category_use_case");
});
