import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import saveCurrencyPlanUseCase from "./saveCurrencyPlanUseCase";

const saveCurrencyPlan = jest.fn();
const useCase = saveCurrencyPlanUseCase({
  travelRepository: { saveCurrencyPlan },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  saveCurrencyPlan.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(saveCurrencyPlan).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  saveCurrencyPlan.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.saveCurrencyPlanUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  saveCurrencyPlan.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.save_currency_plan_use_case");
});
