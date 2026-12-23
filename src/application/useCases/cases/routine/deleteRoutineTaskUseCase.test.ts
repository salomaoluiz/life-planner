import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteRoutineTaskUseCase from "./deleteRoutineTaskUseCase";

const deleteRoutineTask = jest.fn();
const useCase = deleteRoutineTaskUseCase({
  routineRepository: { deleteRoutineTask },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteRoutineTask.mockResolvedValue("result");

  expect(await useCase.execute("x")).toBe("result");
  expect(deleteRoutineTask).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute("x")).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.deleteRoutineTaskUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute("x")).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.delete_routine_task_use_case");
});
