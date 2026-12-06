import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getCompareCandidatesUseCase from "./getCompareCandidatesUseCase";

const getCompareCandidates = jest.fn();
const useCase = getCompareCandidatesUseCase({
  travelRepository: { getCompareCandidates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getCompareCandidates.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getCompareCandidates).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getCompareCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getCompareCandidatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getCompareCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_compare_candidates_use_case");
});
