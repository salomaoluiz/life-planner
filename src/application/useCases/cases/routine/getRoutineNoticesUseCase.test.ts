import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineNoticesUseCase from "./getRoutineNoticesUseCase";

const getRoutineNotices = jest.fn();
const useCase = getRoutineNoticesUseCase({
  routineRepository: { getRoutineNotices },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository AND return its result", async () => {
  getRoutineNotices.mockResolvedValue("result");

  expect(await useCase.execute("r-1")).toBe("result");
  expect(getRoutineNotices).toHaveBeenCalledWith("r-1");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineNotices.mockRejectedValue(error);

  await expect(useCase.execute("r-1")).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineNoticesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineNotices.mockRejectedValue(error);

  await expect(useCase.execute("r-1")).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_notices_use_case");
});
