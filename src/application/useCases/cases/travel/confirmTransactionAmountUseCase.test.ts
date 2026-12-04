import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import confirmTransactionAmountUseCase from "./confirmTransactionAmountUseCase";

const confirmTransactionAmount = jest.fn();
const useCase = confirmTransactionAmountUseCase({
  travelRepository: { confirmTransactionAmount },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  confirmTransactionAmount.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(confirmTransactionAmount).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  confirmTransactionAmount.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.confirmTransactionAmountUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  confirmTransactionAmount.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.confirm_transaction_amount_use_case");
});
