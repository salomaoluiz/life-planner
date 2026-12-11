import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updatePackingTemplateUseCase from "./updatePackingTemplateUseCase";

const updatePackingTemplate = jest.fn();
const useCase = updatePackingTemplateUseCase({
  travelRepository: { updatePackingTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updatePackingTemplate.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(updatePackingTemplate).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updatePackingTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.updatePackingTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updatePackingTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.update_packing_template_use_case");
});
