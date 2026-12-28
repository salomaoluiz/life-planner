import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import changeRoutineExpenseTaskUseCase from "./changeRoutineExpenseTaskUseCase";

const changeExpenseTask = jest.fn();
const useCase = changeRoutineExpenseTaskUseCase({
  routineRepository: { changeExpenseTask },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD pass the params to the repository AND return its result", async () => {
  changeExpenseTask.mockResolvedValue("result");
  const params = { routineId: "r-1" } as never;

  expect(await useCase.execute(params)).toBe("result");
  expect(changeExpenseTask).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  changeExpenseTask.mockRejectedValue(error);

  await expect(useCase.execute({ routineId: "r-1" } as never)).rejects.toBe(
    error,
  );
  expect(error.context).toMatchObject({
    useCase: "routine.changeRoutineExpenseTaskUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  changeExpenseTask.mockRejectedValue(error);

  await expect(useCase.execute({ routineId: "r-1" } as never)).rejects.toBe(
    error,
  );
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "routine.change_routine_expense_task_use_case",
  );
});
