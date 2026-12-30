import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineOverdueUseCase from "./getRoutineOverdueUseCase";

const getRoutineOverdue = jest.fn();
const useCase = getRoutineOverdueUseCase({
  routineRepository: { getRoutineOverdue },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getRoutineOverdue.mockResolvedValue("result");

  expect(await useCase.execute({ ownerId: "o-1" })).toBe("result");
  expect(getRoutineOverdue).toHaveBeenCalledWith({ ownerId: "o-1" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineOverdue.mockRejectedValue(error);

  await expect(useCase.execute({ ownerId: "o-1" })).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineOverdueUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineOverdue.mockRejectedValue(error);

  await expect(useCase.execute({ ownerId: "o-1" })).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_overdue_use_case");
});
