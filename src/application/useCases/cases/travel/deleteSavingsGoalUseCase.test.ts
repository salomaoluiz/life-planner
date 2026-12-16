import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteSavingsGoalUseCase from "./deleteSavingsGoalUseCase";

const deleteSavingsGoal = jest.fn();
const useCase = deleteSavingsGoalUseCase({
  travelRepository: { deleteSavingsGoal },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteSavingsGoal.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(deleteSavingsGoal).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteSavingsGoal.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteSavingsGoalUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteSavingsGoal.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_savings_goal_use_case");
});
