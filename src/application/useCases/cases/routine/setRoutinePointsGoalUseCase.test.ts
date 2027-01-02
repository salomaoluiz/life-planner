import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setRoutinePointsGoalUseCase from "./setRoutinePointsGoalUseCase";

const setPointsGoal = jest.fn();
const useCase = setRoutinePointsGoalUseCase({
  routineRepository: { setPointsGoal },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  setPointsGoal.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(setPointsGoal).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setPointsGoal.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.setRoutinePointsGoalUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setPointsGoal.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.set_routine_points_goal_use_case");
});
