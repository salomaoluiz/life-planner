import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import applyChecklistTemplatesUseCase from "./applyChecklistTemplatesUseCase";

const applyChecklistTemplates = jest.fn();
const useCase = applyChecklistTemplatesUseCase({
  travelRepository: { applyChecklistTemplates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  applyChecklistTemplates.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(applyChecklistTemplates).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  applyChecklistTemplates.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.applyChecklistTemplatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  applyChecklistTemplates.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.apply_checklist_templates_use_case");
});
