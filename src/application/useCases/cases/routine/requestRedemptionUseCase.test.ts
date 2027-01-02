import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import requestRedemptionUseCase from "./requestRedemptionUseCase";

const requestRedemption = jest.fn();
const useCase = requestRedemptionUseCase({
  routineRepository: { requestRedemption },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  requestRedemption.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(requestRedemption).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  requestRedemption.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.requestRedemptionUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  requestRedemption.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.request_redemption_use_case");
});
