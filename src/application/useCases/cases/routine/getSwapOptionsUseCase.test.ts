import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getSwapOptionsUseCase from "./getSwapOptionsUseCase";

const getSwapOptions = jest.fn();
const useCase = getSwapOptionsUseCase({
  routineRepository: { getSwapOptions },
} as unknown as Repositories);
const params = { familyId: "f-1", userId: "u-2" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getSwapOptions.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(getSwapOptions).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getSwapOptions.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getSwapOptionsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getSwapOptions.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_swap_options_use_case");
});
