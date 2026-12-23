import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutinesUseCase from "./getRoutinesUseCase";

const getRoutines = jest.fn();
const useCase = getRoutinesUseCase({
  routineRepository: { getRoutines },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getRoutines.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getRoutines).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutines.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutinesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutines.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routines_use_case");
});
