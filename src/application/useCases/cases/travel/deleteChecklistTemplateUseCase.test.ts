import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteChecklistTemplateUseCase from "./deleteChecklistTemplateUseCase";

const deleteChecklistTemplate = jest.fn();
const useCase = deleteChecklistTemplateUseCase({
  travelRepository: { deleteChecklistTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteChecklistTemplate.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(deleteChecklistTemplate).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteChecklistTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteChecklistTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteChecklistTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_checklist_template_use_case");
});
