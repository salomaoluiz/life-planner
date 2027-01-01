import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateRoutineRewardUseCase from "./updateRoutineRewardUseCase";

const updateReward = jest.fn();
const useCase = updateRoutineRewardUseCase({
  routineRepository: { updateReward },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  updateReward.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(updateReward).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateReward.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.updateRoutineRewardUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateReward.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.update_routine_reward_use_case");
});
