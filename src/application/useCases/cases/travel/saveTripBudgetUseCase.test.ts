import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import saveTripBudgetUseCase from "./saveTripBudgetUseCase";

const saveTripBudget = jest.fn();
const useCase = saveTripBudgetUseCase({
  travelRepository: { saveTripBudget },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  saveTripBudget.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(saveTripBudget).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  saveTripBudget.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.saveTripBudgetUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  saveTripBudget.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.save_trip_budget_use_case");
});
