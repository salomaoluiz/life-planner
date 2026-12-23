import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineDayUseCase from "./getRoutineDayUseCase";

const getDay = jest.fn();
const useCase = getRoutineDayUseCase({
  routineRepository: { getDay },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getDay.mockResolvedValue("result");

  expect(await useCase.execute({ taskId: "t-1" } as never)).toBe("result");
  expect(getDay).toHaveBeenCalledWith({ taskId: "t-1" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getDay.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineDayUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getDay.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toContain("routine.");
});
