import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTripGuestSuggestionsUseCase from "./getTripGuestSuggestionsUseCase";

const getGuestSuggestions = jest.fn();
const useCase = getTripGuestSuggestionsUseCase({
  travelRepository: { getGuestSuggestions },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getGuestSuggestions.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getGuestSuggestions).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getGuestSuggestions.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getTripGuestSuggestionsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getGuestSuggestions.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_trip_guest_suggestions_use_case");
});
