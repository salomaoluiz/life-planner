import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import reactivateRoutineTaskUseCase from "./reactivateRoutineTaskUseCase";

const updateRoutineTask = jest.fn();
const useCase = reactivateRoutineTaskUseCase({
  routineRepository: { updateRoutineTask },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateRoutineTask.mockResolvedValue("result");

  expect(await useCase.execute("x")).toBe("result");
  expect(updateRoutineTask).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute("x")).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.reactivateRoutineTaskUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute("x")).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.reactivate_routine_task_use_case");
});
