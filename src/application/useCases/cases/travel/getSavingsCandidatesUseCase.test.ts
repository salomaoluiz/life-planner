import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getSavingsCandidatesUseCase from "./getSavingsCandidatesUseCase";

const getSavingsCandidates = jest.fn();
const useCase = getSavingsCandidatesUseCase({
  travelRepository: { getSavingsCandidates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getSavingsCandidates.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getSavingsCandidates).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getSavingsCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getSavingsCandidatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getSavingsCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_savings_candidates_use_case");
});
