import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineGoalDayUseCase from "./getRoutineGoalDayUseCase";

const getGoalDay = jest.fn();
const useCase = getRoutineGoalDayUseCase({
  routineRepository: { getGoalDay },
} as unknown as Repositories);
const params = { dueDate: "2026-12-24", taskId: "t-1" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getGoalDay.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(getGoalDay).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getGoalDay.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineGoalDayUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getGoalDay.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_goal_day_use_case");
});
