import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteCurrencyPlanUseCase from "./deleteCurrencyPlanUseCase";

const deleteCurrencyPlan = jest.fn();
const useCase = deleteCurrencyPlanUseCase({
  travelRepository: { deleteCurrencyPlan },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteCurrencyPlan.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(deleteCurrencyPlan).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteCurrencyPlan.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteCurrencyPlanUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteCurrencyPlan.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_currency_plan_use_case");
});
