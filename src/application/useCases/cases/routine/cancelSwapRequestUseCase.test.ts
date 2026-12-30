import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import cancelSwapRequestUseCase from "./cancelSwapRequestUseCase";

const cancelSwapRequest = jest.fn();
const useCase = cancelSwapRequestUseCase({
  routineRepository: { cancelSwapRequest },
} as unknown as Repositories);
const params = "q-1" as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  cancelSwapRequest.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(cancelSwapRequest).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  cancelSwapRequest.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.cancelSwapRequestUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  cancelSwapRequest.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.cancel_swap_request_use_case");
});
