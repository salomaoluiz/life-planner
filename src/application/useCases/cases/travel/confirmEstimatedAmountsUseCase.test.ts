import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import confirmEstimatedAmountsUseCase from "./confirmEstimatedAmountsUseCase";

const confirmEstimatedAmounts = jest.fn();
const useCase = confirmEstimatedAmountsUseCase({
  travelRepository: { confirmEstimatedAmounts },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  confirmEstimatedAmounts.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(confirmEstimatedAmounts).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  confirmEstimatedAmounts.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.confirmEstimatedAmountsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  confirmEstimatedAmounts.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.confirm_estimated_amounts_use_case");
});
