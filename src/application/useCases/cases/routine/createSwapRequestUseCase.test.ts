import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createSwapRequestUseCase from "./createSwapRequestUseCase";

const createSwapRequest = jest.fn();
const useCase = createSwapRequestUseCase({
  routineRepository: { createSwapRequest },
} as unknown as Repositories);
const params = {
  dueDate: "2026-12-25",
  kind: "PASS",
  targetUserId: null,
  taskId: "t-1",
} as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  createSwapRequest.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(createSwapRequest).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createSwapRequest.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.createSwapRequestUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createSwapRequest.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.create_swap_request_use_case");
});
