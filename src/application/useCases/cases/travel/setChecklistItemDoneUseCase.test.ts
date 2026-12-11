import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setChecklistItemDoneUseCase from "./setChecklistItemDoneUseCase";

const setChecklistItemDone = jest.fn();
const useCase = setChecklistItemDoneUseCase({
  travelRepository: { setChecklistItemDone },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setChecklistItemDone.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(setChecklistItemDone).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setChecklistItemDone.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setChecklistItemDoneUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setChecklistItemDone.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.set_checklist_item_done_use_case");
});
