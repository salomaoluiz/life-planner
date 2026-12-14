import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import saveTripPackingAsTemplateUseCase from "./saveTripPackingAsTemplateUseCase";

const saveTripPackingAsTemplate = jest.fn();
const useCase = saveTripPackingAsTemplateUseCase({
  travelRepository: { saveTripPackingAsTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  saveTripPackingAsTemplate.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(saveTripPackingAsTemplate).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  saveTripPackingAsTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.saveTripPackingAsTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  saveTripPackingAsTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "travel.save_trip_packing_as_template_use_case",
  );
});
