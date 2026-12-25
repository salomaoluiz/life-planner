import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineMaintenanceUseCase from "./getRoutineMaintenanceUseCase";

const getRoutineMaintenance = jest.fn();
const useCase = getRoutineMaintenanceUseCase({
  routineRepository: { getRoutineMaintenance },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository once with the params AND return its result", async () => {
  getRoutineMaintenance.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(getRoutineMaintenance).toHaveBeenCalledTimes(1);
  expect(getRoutineMaintenance).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineMaintenance.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineMaintenanceUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineMaintenance.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_maintenance_use_case");
});
