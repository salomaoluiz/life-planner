import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setLeftoverKeptUseCase from "./setLeftoverKeptUseCase";

const setLeftoverKept = jest.fn();
const useCase = setLeftoverKeptUseCase({
  travelRepository: { setLeftoverKept },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setLeftoverKept.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(setLeftoverKept).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setLeftoverKept.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setLeftoverKeptUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setLeftoverKept.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.set_leftover_kept_use_case");
});
