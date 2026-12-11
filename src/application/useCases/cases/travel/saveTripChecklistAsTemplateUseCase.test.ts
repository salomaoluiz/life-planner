import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import saveTripChecklistAsTemplateUseCase from "./saveTripChecklistAsTemplateUseCase";

const saveTripChecklistAsTemplate = jest.fn();
const useCase = saveTripChecklistAsTemplateUseCase({
  travelRepository: { saveTripChecklistAsTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  saveTripChecklistAsTemplate.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(saveTripChecklistAsTemplate).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  saveTripChecklistAsTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.saveTripChecklistAsTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  saveTripChecklistAsTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "travel.save_trip_checklist_as_template_use_case",
  );
});
