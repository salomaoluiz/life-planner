import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import unlinkRoutineExpenseUseCase from "./unlinkRoutineExpenseUseCase";

const unlinkExpense = jest.fn();
const useCase = unlinkRoutineExpenseUseCase({
  routineRepository: { unlinkExpense },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD pass the params to the repository AND return its result", async () => {
  unlinkExpense.mockResolvedValue("result");
  const params = { routineId: "r-1" } as never;

  expect(await useCase.execute(params)).toBe("result");
  expect(unlinkExpense).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  unlinkExpense.mockRejectedValue(error);

  await expect(useCase.execute({ routineId: "r-1" } as never)).rejects.toBe(
    error,
  );
  expect(error.context).toMatchObject({
    useCase: "routine.unlinkRoutineExpenseUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  unlinkExpense.mockRejectedValue(error);

  await expect(useCase.execute({ routineId: "r-1" } as never)).rejects.toBe(
    error,
  );
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.unlink_routine_expense_use_case");
});
