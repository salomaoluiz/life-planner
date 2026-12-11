import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createChecklistItemsUseCase from "./createChecklistItemsUseCase";

const createChecklistItems = jest.fn();
const useCase = createChecklistItemsUseCase({
  travelRepository: { createChecklistItems },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  createChecklistItems.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(createChecklistItems).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createChecklistItems.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.createChecklistItemsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createChecklistItems.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.create_checklist_items_use_case");
});
