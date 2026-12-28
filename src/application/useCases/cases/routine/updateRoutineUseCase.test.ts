import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateRoutineUseCase from "./updateRoutineUseCase";

const updateRoutine = jest.fn();
const useCase = updateRoutineUseCase({
  routineRepository: { updateRoutine },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateRoutine.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(updateRoutine).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateRoutine.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.updateRoutineUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateRoutine.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.update_routine_use_case");
});
