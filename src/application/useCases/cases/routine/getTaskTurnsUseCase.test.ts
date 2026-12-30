import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTaskTurnsUseCase from "./getTaskTurnsUseCase";

const getTaskTurns = jest.fn();
const useCase = getTaskTurnsUseCase({
  routineRepository: { getTaskTurns },
} as unknown as Repositories);
const params = { taskId: "t-1" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getTaskTurns.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(getTaskTurns).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTaskTurns.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getTaskTurnsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getTaskTurns.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_task_turns_use_case");
});
