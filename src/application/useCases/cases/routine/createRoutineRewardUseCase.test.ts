import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createRoutineRewardUseCase from "./createRoutineRewardUseCase";

const createReward = jest.fn();
const useCase = createRoutineRewardUseCase({
  routineRepository: { createReward },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  createReward.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(createReward).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createReward.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.createRoutineRewardUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createReward.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.create_routine_reward_use_case");
});
