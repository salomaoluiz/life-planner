import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineTaskHistoryUseCase from "./getRoutineTaskHistoryUseCase";

const getRoutineTaskHistory = jest.fn();
const useCase = getRoutineTaskHistoryUseCase({
  routineRepository: { getRoutineTaskHistory },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getRoutineTaskHistory.mockResolvedValue("result");

  expect(await useCase.execute({ taskId: "t-1" })).toBe("result");
  expect(getRoutineTaskHistory).toHaveBeenCalledWith({ taskId: "t-1" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineTaskHistory.mockRejectedValue(error);

  await expect(useCase.execute({ taskId: "t-1" })).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineTaskHistoryUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineTaskHistory.mockRejectedValue(error);

  await expect(useCase.execute({ taskId: "t-1" })).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_task_history_use_case");
});
