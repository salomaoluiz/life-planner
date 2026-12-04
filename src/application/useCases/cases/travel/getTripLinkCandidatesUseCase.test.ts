import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTripLinkCandidatesUseCase from "./getTripLinkCandidatesUseCase";

const getTripLinkCandidates = jest.fn();
const useCase = getTripLinkCandidatesUseCase({
  travelRepository: { getTripLinkCandidates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getTripLinkCandidates.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getTripLinkCandidates).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTripLinkCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getTripLinkCandidatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getTripLinkCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_trip_link_candidates_use_case");
});
