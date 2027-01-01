import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import refuseRedemptionUseCase from "./refuseRedemptionUseCase";

const refuseRedemption = jest.fn();
const useCase = refuseRedemptionUseCase({
  routineRepository: { refuseRedemption },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  refuseRedemption.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(refuseRedemption).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  refuseRedemption.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.refuseRedemptionUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  refuseRedemption.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.refuse_redemption_use_case");
});
