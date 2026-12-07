import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getPlaceCategoriesUseCase from "./getPlaceCategoriesUseCase";

const getPlaceCategories = jest.fn();
const useCase = getPlaceCategoriesUseCase({
  travelRepository: { getPlaceCategories },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getPlaceCategories.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getPlaceCategories).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getPlaceCategories.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getPlaceCategoriesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getPlaceCategories.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_place_categories_use_case");
});
