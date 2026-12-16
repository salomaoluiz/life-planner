import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import unmarkWalletUseCase from "./unmarkWalletUseCase";

const unmarkWallet = jest.fn();
const useCase = unmarkWalletUseCase({
  travelRepository: { unmarkWallet },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  unmarkWallet.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(unmarkWallet).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  unmarkWallet.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.unmarkWalletUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  unmarkWallet.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.unmark_wallet_use_case");
});
