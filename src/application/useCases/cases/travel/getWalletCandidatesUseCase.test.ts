import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getWalletCandidatesUseCase from "./getWalletCandidatesUseCase";

const getWalletCandidates = jest.fn();
const useCase = getWalletCandidatesUseCase({
  travelRepository: { getWalletCandidates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getWalletCandidates.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getWalletCandidates).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getWalletCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getWalletCandidatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getWalletCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_wallet_candidates_use_case");
});
