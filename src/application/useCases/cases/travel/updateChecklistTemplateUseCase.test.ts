import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateChecklistTemplateUseCase from "./updateChecklistTemplateUseCase";

const updateChecklistTemplate = jest.fn();
const useCase = updateChecklistTemplateUseCase({
  travelRepository: { updateChecklistTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateChecklistTemplate.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(updateChecklistTemplate).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateChecklistTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.updateChecklistTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateChecklistTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.update_checklist_template_use_case");
});
