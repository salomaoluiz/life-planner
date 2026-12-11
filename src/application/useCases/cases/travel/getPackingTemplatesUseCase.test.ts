import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getPackingTemplatesUseCase from "./getPackingTemplatesUseCase";

const getPackingTemplates = jest.fn();
const useCase = getPackingTemplatesUseCase({
  travelRepository: { getPackingTemplates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getPackingTemplates.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(getPackingTemplates).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getPackingTemplates.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getPackingTemplatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getPackingTemplates.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_packing_templates_use_case");
});
