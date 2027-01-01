import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutinePointsLedgerUseCase from "./getRoutinePointsLedgerUseCase";

const getPointsLedger = jest.fn();
const useCase = getRoutinePointsLedgerUseCase({
  routineRepository: { getPointsLedger },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getPointsLedger.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(getPointsLedger).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getPointsLedger.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutinePointsLedgerUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getPointsLedger.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_points_ledger_use_case");
});
