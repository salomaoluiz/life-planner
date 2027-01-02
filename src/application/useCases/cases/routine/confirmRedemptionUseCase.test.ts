import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import confirmRedemptionUseCase from "./confirmRedemptionUseCase";

const confirmRedemption = jest.fn();
const useCase = confirmRedemptionUseCase({
  routineRepository: { confirmRedemption },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  confirmRedemption.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(confirmRedemption).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  confirmRedemption.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.confirmRedemptionUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  confirmRedemption.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.confirm_redemption_use_case");
});
