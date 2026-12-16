import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import saveSavingsGoalUseCase from "./saveSavingsGoalUseCase";

const saveSavingsGoal = jest.fn();
const useCase = saveSavingsGoalUseCase({
  travelRepository: { saveSavingsGoal },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  saveSavingsGoal.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(saveSavingsGoal).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  saveSavingsGoal.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.saveSavingsGoalUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  saveSavingsGoal.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.save_savings_goal_use_case");
});
