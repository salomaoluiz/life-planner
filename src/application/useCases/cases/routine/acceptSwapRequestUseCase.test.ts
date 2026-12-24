import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import acceptSwapRequestUseCase from "./acceptSwapRequestUseCase";

const acceptSwapRequest = jest.fn();
const useCase = acceptSwapRequestUseCase({
  routineRepository: { acceptSwapRequest },
} as unknown as Repositories);
const params = "q-1" as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  acceptSwapRequest.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(acceptSwapRequest).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  acceptSwapRequest.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.acceptSwapRequestUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  acceptSwapRequest.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.accept_swap_request_use_case");
});
