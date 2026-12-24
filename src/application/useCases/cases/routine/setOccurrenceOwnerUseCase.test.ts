import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setOccurrenceOwnerUseCase from "./setOccurrenceOwnerUseCase";

const setOccurrenceOwner = jest.fn();
const useCase = setOccurrenceOwnerUseCase({
  routineRepository: { setOccurrenceOwner },
} as unknown as Repositories);
const params = { dueDate: "2026-12-25", taskId: "t-1", userId: "u-2" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  setOccurrenceOwner.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(setOccurrenceOwner).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setOccurrenceOwner.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.setOccurrenceOwnerUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setOccurrenceOwner.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.set_occurrence_owner_use_case");
});
