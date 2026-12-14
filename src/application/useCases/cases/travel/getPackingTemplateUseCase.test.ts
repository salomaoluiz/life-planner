import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getPackingTemplateUseCase from "./getPackingTemplateUseCase";

const getPackingTemplate = jest.fn();
const useCase = getPackingTemplateUseCase({
  travelRepository: { getPackingTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getPackingTemplate.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(getPackingTemplate).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getPackingTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getPackingTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getPackingTemplate.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_packing_template_use_case");
});
