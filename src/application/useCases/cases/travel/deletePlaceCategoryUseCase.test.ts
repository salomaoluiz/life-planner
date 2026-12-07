import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deletePlaceCategoryUseCase from "./deletePlaceCategoryUseCase";

const deletePlaceCategory = jest.fn();
const useCase = deletePlaceCategoryUseCase({
  travelRepository: { deletePlaceCategory },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deletePlaceCategory.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(deletePlaceCategory).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deletePlaceCategory.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deletePlaceCategoryUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deletePlaceCategory.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_place_category_use_case");
});
