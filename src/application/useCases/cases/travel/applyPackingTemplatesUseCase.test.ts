import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import applyPackingTemplatesUseCase from "./applyPackingTemplatesUseCase";

const applyPackingTemplates = jest.fn();
const useCase = applyPackingTemplatesUseCase({
  travelRepository: { applyPackingTemplates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  applyPackingTemplates.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(applyPackingTemplates).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  applyPackingTemplates.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.applyPackingTemplatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  applyPackingTemplates.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.apply_packing_templates_use_case");
});
