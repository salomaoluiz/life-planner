import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateRoutineTaskUseCase from "./updateRoutineTaskUseCase";

const updateRoutineTask = jest.fn();
const useCase = updateRoutineTaskUseCase({
  routineRepository: { updateRoutineTask },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateRoutineTask.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(updateRoutineTask).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.updateRoutineTaskUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.update_routine_task_use_case");
});
