import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getBudgetSuggestionsUseCase from "./getBudgetSuggestionsUseCase";

const getBudgetSuggestions = jest.fn();
const useCase = getBudgetSuggestionsUseCase({
  travelRepository: { getBudgetSuggestions },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getBudgetSuggestions.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getBudgetSuggestions).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getBudgetSuggestions.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getBudgetSuggestionsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getBudgetSuggestions.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_budget_suggestions_use_case");
});
