import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getChecklistTemplatesUseCase from "./getChecklistTemplatesUseCase";

const getChecklistTemplates = jest.fn();
const useCase = getChecklistTemplatesUseCase({
  travelRepository: { getChecklistTemplates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getChecklistTemplates.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(getChecklistTemplates).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getChecklistTemplates.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getChecklistTemplatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getChecklistTemplates.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_checklist_templates_use_case");
});
