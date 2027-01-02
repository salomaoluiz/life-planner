import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteLastRoutineGoalEntryUseCase from "./deleteLastRoutineGoalEntryUseCase";

const deleteLastGoalEntry = jest.fn();
const useCase = deleteLastRoutineGoalEntryUseCase({
  routineRepository: { deleteLastGoalEntry },
} as unknown as Repositories);
const params = { dueDate: "2026-12-24", taskId: "t-1" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  deleteLastGoalEntry.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(deleteLastGoalEntry).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteLastGoalEntry.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.deleteLastRoutineGoalEntryUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteLastGoalEntry.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "routine.delete_last_routine_goal_entry_use_case",
  );
});
