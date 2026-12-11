import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createChecklistTemplateUseCase from "./createChecklistTemplateUseCase";

const createChecklistTemplate = jest.fn();
const useCase = createChecklistTemplateUseCase({
  travelRepository: { createChecklistTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  createChecklistTemplate.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(createChecklistTemplate).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createChecklistTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.createChecklistTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createChecklistTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.create_checklist_template_use_case");
});
