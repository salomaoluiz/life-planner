import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import addRoutineGoalEntryUseCase from "./addRoutineGoalEntryUseCase";

const addGoalEntry = jest.fn();
const useCase = addRoutineGoalEntryUseCase({
  routineRepository: { addGoalEntry },
} as unknown as Repositories);
const params = { dueDate: "2026-12-24", taskId: "t-1" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  addGoalEntry.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(addGoalEntry).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  addGoalEntry.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.addRoutineGoalEntryUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  addGoalEntry.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.add_routine_goal_entry_use_case");
});
