import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import linkRoutineExpensesUseCase from "./linkRoutineExpensesUseCase";

const linkExpenses = jest.fn();
const useCase = linkRoutineExpensesUseCase({
  routineRepository: { linkExpenses },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD pass the params to the repository AND return its result", async () => {
  linkExpenses.mockResolvedValue("result");
  const params = { routineId: "r-1" } as never;

  expect(await useCase.execute(params)).toBe("result");
  expect(linkExpenses).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  linkExpenses.mockRejectedValue(error);

  await expect(useCase.execute({ routineId: "r-1" } as never)).rejects.toBe(
    error,
  );
  expect(error.context).toMatchObject({
    useCase: "routine.linkRoutineExpensesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  linkExpenses.mockRejectedValue(error);

  await expect(useCase.execute({ routineId: "r-1" } as never)).rejects.toBe(
    error,
  );
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.link_routine_expenses_use_case");
});
