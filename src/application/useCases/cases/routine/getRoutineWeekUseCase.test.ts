import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineWeekUseCase from "./getRoutineWeekUseCase";

const getRoutineWeek = jest.fn();
const useCase = getRoutineWeekUseCase({
  routineRepository: { getRoutineWeek },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getRoutineWeek.mockResolvedValue("result");

  expect(await useCase.execute({ ownerId: "o-1", week: "2026-12-21" })).toBe(
    "result",
  );
  expect(getRoutineWeek).toHaveBeenCalledWith({
    ownerId: "o-1",
    week: "2026-12-21",
  });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineWeek.mockRejectedValue(error);

  await expect(useCase.execute({ ownerId: "o-1" })).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineWeekUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineWeek.mockRejectedValue(error);

  await expect(useCase.execute({ ownerId: "o-1" })).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_week_use_case");
});
