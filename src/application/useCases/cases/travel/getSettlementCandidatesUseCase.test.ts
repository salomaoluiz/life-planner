import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getSettlementCandidatesUseCase from "./getSettlementCandidatesUseCase";

const getSettlementCandidates = jest.fn();
const useCase = getSettlementCandidatesUseCase({
  travelRepository: { getSettlementCandidates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getSettlementCandidates.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(getSettlementCandidates).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getSettlementCandidates.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getSettlementCandidatesUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  getSettlementCandidates.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
