import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateChecklistItemUseCase from "./updateChecklistItemUseCase";

const updateChecklistItem = jest.fn();
const useCase = updateChecklistItemUseCase({
  travelRepository: { updateChecklistItem },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateChecklistItem.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(updateChecklistItem).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateChecklistItem.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.updateChecklistItemUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateChecklistItem.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.update_checklist_item_use_case");
});
