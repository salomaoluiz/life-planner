import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteGuestExpenseUseCase from "./deleteGuestExpenseUseCase";

const deleteGuestExpense = jest.fn();
const useCase = deleteGuestExpenseUseCase({
  travelRepository: { deleteGuestExpense },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteGuestExpense.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(deleteGuestExpense).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteGuestExpense.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteGuestExpenseUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  deleteGuestExpense.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
