import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import clearChecklistItemDoneUseCase from "./clearChecklistItemDoneUseCase";

const clearChecklistItemDone = jest.fn();
const useCase = clearChecklistItemDoneUseCase({
  travelRepository: { clearChecklistItemDone },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  clearChecklistItemDone.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(clearChecklistItemDone).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  clearChecklistItemDone.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.clearChecklistItemDoneUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  clearChecklistItemDone.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.clear_checklist_item_done_use_case");
});
