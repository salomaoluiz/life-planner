import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createPlaceCategoryUseCase from "./createPlaceCategoryUseCase";

const createPlaceCategory = jest.fn();
const useCase = createPlaceCategoryUseCase({
  travelRepository: { createPlaceCategory },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  createPlaceCategory.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(createPlaceCategory).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createPlaceCategory.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.createPlaceCategoryUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createPlaceCategory.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.create_place_category_use_case");
});
