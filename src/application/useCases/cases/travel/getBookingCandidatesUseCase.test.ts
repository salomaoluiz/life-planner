import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getBookingCandidatesUseCase from "./getBookingCandidatesUseCase";

const getBookingCandidates = jest.fn();
const useCase = getBookingCandidatesUseCase({
  travelRepository: { getBookingCandidates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getBookingCandidates.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getBookingCandidates).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getBookingCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getBookingCandidatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getBookingCandidates.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_booking_candidates_use_case");
});
