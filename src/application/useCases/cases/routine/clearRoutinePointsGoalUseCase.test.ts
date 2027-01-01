import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import clearRoutinePointsGoalUseCase from "./clearRoutinePointsGoalUseCase";

const clearPointsGoal = jest.fn();
const useCase = clearRoutinePointsGoalUseCase({
  routineRepository: { clearPointsGoal },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  clearPointsGoal.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(clearPointsGoal).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  clearPointsGoal.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.clearRoutinePointsGoalUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  clearPointsGoal.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.clear_routine_points_goal_use_case");
});
