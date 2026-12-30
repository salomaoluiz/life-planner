import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineNoticesTodayUseCase from "./getRoutineNoticesTodayUseCase";

const getRoutineNoticesToday = jest.fn();
const useCase = getRoutineNoticesTodayUseCase({
  routineRepository: { getRoutineNoticesToday },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository AND return its result", async () => {
  getRoutineNoticesToday.mockResolvedValue("result");

  expect(await useCase.execute()).toBe("result");
  expect(getRoutineNoticesToday).toHaveBeenCalledWith();
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineNoticesToday.mockRejectedValue(error);

  await expect(useCase.execute()).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineNoticesTodayUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineNoticesToday.mockRejectedValue(error);

  await expect(useCase.execute()).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_notices_today_use_case");
});
