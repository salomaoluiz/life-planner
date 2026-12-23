import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineBalanceUseCase from "./getRoutineBalanceUseCase";

const getBalance = jest.fn();
const useCase = getRoutineBalanceUseCase({
  routineRepository: { getBalance },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getBalance.mockResolvedValue("result");

  expect(await useCase.execute({ familyId: "f-1", week: "2026-12-21" })).toBe(
    "result",
  );
  expect(getBalance).toHaveBeenCalledWith({
    familyId: "f-1",
    week: "2026-12-21",
  });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getBalance.mockRejectedValue(error);

  await expect(useCase.execute({ familyId: "f-1" })).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineBalanceUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getBalance.mockRejectedValue(error);

  await expect(useCase.execute({ familyId: "f-1" })).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_balance_use_case");
});
