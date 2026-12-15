import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateGuestExpenseUseCase from "./updateGuestExpenseUseCase";

const updateGuestExpense = jest.fn();
const useCase = updateGuestExpenseUseCase({
  travelRepository: { updateGuestExpense },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateGuestExpense.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(updateGuestExpense).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateGuestExpense.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.updateGuestExpenseUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  updateGuestExpense.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
