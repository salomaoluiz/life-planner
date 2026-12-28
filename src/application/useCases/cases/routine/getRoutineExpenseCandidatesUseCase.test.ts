import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineExpenseCandidatesUseCase from "./getRoutineExpenseCandidatesUseCase";

const getExpenseCandidates = jest.fn();
const useCase = getRoutineExpenseCandidatesUseCase({
  routineRepository: { getExpenseCandidates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD pass the params to the repository AND return its result", async () => {
  getExpenseCandidates.mockResolvedValue("result");
  const params = { routineId: "r-1" } as never;

  expect(await useCase.execute(params)).toBe("result");
  expect(getExpenseCandidates).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getExpenseCandidates.mockRejectedValue(error);

  await expect(useCase.execute({ routineId: "r-1" } as never)).rejects.toBe(
    error,
  );
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineExpenseCandidatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getExpenseCandidates.mockRejectedValue(error);

  await expect(useCase.execute({ routineId: "r-1" } as never)).rejects.toBe(
    error,
  );
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "routine.get_routine_expense_candidates_use_case",
  );
});
