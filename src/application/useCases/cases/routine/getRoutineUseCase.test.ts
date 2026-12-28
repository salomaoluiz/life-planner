import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineUseCase from "./getRoutineUseCase";

const getRoutine = jest.fn();
const useCase = getRoutineUseCase({
  routineRepository: { getRoutine },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getRoutine.mockResolvedValue("result");

  expect(await useCase.execute("x")).toBe("result");
  expect(getRoutine).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutine.mockRejectedValue(error);

  await expect(useCase.execute("x")).rejects.toBe(error);
  expect(error.context).toMatchObject({ useCase: "routine.getRoutineUseCase" });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutine.mockRejectedValue(error);

  await expect(useCase.execute("x")).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_use_case");
});
