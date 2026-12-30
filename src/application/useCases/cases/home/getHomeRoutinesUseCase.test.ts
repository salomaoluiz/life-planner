import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getHomeRoutinesUseCase from "./getHomeRoutinesUseCase";

const getRoutineHome = jest.fn();
const useCase = getHomeRoutinesUseCase({
  routineRepository: { getRoutineHome },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getRoutineHome.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getRoutineHome).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineHome.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "home.getHomeRoutinesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineHome.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("home.get_home_routines_use_case");
});
