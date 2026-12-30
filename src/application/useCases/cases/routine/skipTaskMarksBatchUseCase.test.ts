import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import skipTaskMarksBatchUseCase from "./skipTaskMarksBatchUseCase";

const skipTaskMarksBatch = jest.fn();
const useCase = skipTaskMarksBatchUseCase({
  routineRepository: { skipTaskMarksBatch },
} as unknown as Repositories);

const input = { dueDates: ["2026-12-21"], taskId: "task-1" };

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  skipTaskMarksBatch.mockResolvedValue("result");

  expect(await useCase.execute(input)).toBe("result");
  expect(skipTaskMarksBatch).toHaveBeenCalledWith(input);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  skipTaskMarksBatch.mockRejectedValue(error);

  await expect(useCase.execute(input)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.skipTaskMarksBatchUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  skipTaskMarksBatch.mockRejectedValue(error);

  await expect(useCase.execute(input)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.skip_task_marks_batch_use_case");
});
