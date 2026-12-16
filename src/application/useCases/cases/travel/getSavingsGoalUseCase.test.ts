import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getSavingsGoalUseCase from "./getSavingsGoalUseCase";

const getSavingsGoal = jest.fn();
const useCase = getSavingsGoalUseCase({
  travelRepository: { getSavingsGoal },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getSavingsGoal.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getSavingsGoal).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getSavingsGoal.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getSavingsGoalUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getSavingsGoal.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_savings_goal_use_case");
});
