import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import cancelRedemptionUseCase from "./cancelRedemptionUseCase";

const cancelRedemption = jest.fn();
const useCase = cancelRedemptionUseCase({
  routineRepository: { cancelRedemption },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  cancelRedemption.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(cancelRedemption).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  cancelRedemption.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.cancelRedemptionUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  cancelRedemption.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.cancel_redemption_use_case");
});
