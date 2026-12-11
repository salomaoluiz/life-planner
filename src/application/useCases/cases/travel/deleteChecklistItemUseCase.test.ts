import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteChecklistItemUseCase from "./deleteChecklistItemUseCase";

const deleteChecklistItem = jest.fn();
const useCase = deleteChecklistItemUseCase({
  travelRepository: { deleteChecklistItem },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteChecklistItem.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(deleteChecklistItem).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteChecklistItem.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteChecklistItemUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteChecklistItem.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_checklist_item_use_case");
});
