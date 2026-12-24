import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import refuseSwapRequestUseCase from "./refuseSwapRequestUseCase";

const refuseSwapRequest = jest.fn();
const useCase = refuseSwapRequestUseCase({
  routineRepository: { refuseSwapRequest },
} as unknown as Repositories);
const params = "q-1" as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  refuseSwapRequest.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(refuseSwapRequest).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  refuseSwapRequest.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.refuseSwapRequestUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  refuseSwapRequest.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.refuse_swap_request_use_case");
});
